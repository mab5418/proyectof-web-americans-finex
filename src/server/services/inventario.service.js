// Servicio de inventario: consultas, ajustes, reservas y alertas de stock.

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import {
  RolUsuario,
  TipoNotificacion,
  PrioridadNotificacion,
} from "../../lib/constantes.js";

export async function obtenerInventarioPorId(id) {
  const inventario = await db.inventario.findUnique({
    where: { id },
    include: {
      producto: { select: { id: true, nombre: true, sku: true, slug: true } },
      sucursal: { select: { id: true, nombre: true, slug: true } },
    },
  });

  if (!inventario) throw new ErrorApi("NO_ENCONTRADO", "El registro de inventario no existe.", 404);
  return inventario;
}

export function serializarInventario(inv) {
  return {
    id: inv.id,
    productoId: inv.productoId,
    producto: inv.producto ? { id: inv.producto.id, nombre: inv.producto.nombre, sku: inv.producto.sku, slug: inv.producto.slug } : undefined,
    sucursalId: inv.sucursalId,
    sucursal: inv.sucursal ? { id: inv.sucursal.id, nombre: inv.sucursal.nombre, slug: inv.sucursal.slug } : undefined,
    stockActual: inv.stockActual,
    stockReservado: inv.stockReservado,
    stockDisponible: inv.stockActual - inv.stockReservado,
    stockMinimo: inv.stockMinimo,
    actualizadoEn: inv.actualizadoEn,
  };
}

// Registra un movimiento de inventario dentro de una transacción (tx).
export async function registrarMovimiento(tx, datos) {
  return tx.movimientoInventario.create({ data: datos });
}

// Evalúa el stock tras un cambio y genera (o resuelve) alertas de stock.
// El índice parcial único impide alertas duplicadas mientras una siga activa.
export async function evaluarAlertaStock(tx, inventario) {
  const { productoId, sucursalId, stockActual, stockMinimo } = inventario;

  let tipo = null;
  if (stockActual <= 0) tipo = TipoNotificacion.STOCK_AGOTADO;
  else if (stockMinimo > 0 && stockActual <= stockMinimo) tipo = TipoNotificacion.STOCK_BAJO;

  if (tipo) {
    try {
      await tx.notificacion.create({
        data: {
          tipo,
          prioridad: tipo === TipoNotificacion.STOCK_AGOTADO ? PrioridadNotificacion.ALTA : PrioridadNotificacion.MEDIA,
          titulo: tipo === TipoNotificacion.STOCK_AGOTADO ? "Stock agotado" : "Stock bajo",
          mensaje: `El inventario quedó con ${stockActual} unidades.`,
          rolDestino: RolUsuario.ADMIN,
          sucursalId,
          productoId,
          urlDestino: "/admin/inventario",
        },
      });
    } catch (error) {
      if (error?.code !== "P2002") throw error;
    }
  } else {
    await tx.notificacion.updateMany({
      where: {
        productoId,
        sucursalId,
        tipo: { in: [TipoNotificacion.STOCK_BAJO, TipoNotificacion.STOCK_AGOTADO] },
        resueltaEn: null,
      },
      data: { resueltaEn: new Date() },
    });
  }
}

// Disponibilidad por producto y sucursal para el flujo de reserva.
export async function listarDisponibilidad() {
  const filas = await db.inventario.findMany({
    where: {
      producto: { activo: true, eliminadoEn: null },
      sucursal: { activo: true },
    },
    select: {
      productoId: true,
      sucursalId: true,
      stockActual: true,
      stockReservado: true,
    },
  });

  const mapa = {};
  for (const fila of filas) {
    (mapa[fila.productoId] ??= []).push({
      sucursalId: fila.sucursalId,
      stockDisponible: Math.max(0, fila.stockActual - fila.stockReservado),
    });
  }

  return mapa;
}

// Ajusta únicamente el stock mínimo del inventario. El stock actual y el
// reservado solo cambian por movimientos (entradas, reservas y ventas), por lo
// que no se editan manualmente desde aquí.
export async function ajustarStockMinimo(inventarioId, { stockMinimo }, usuario) {
  return db.$transaction(async (tx) => {
    const inv = await tx.inventario.findUnique({ where: { id: inventarioId } });
    if (!inv) throw new ErrorApi("NO_ENCONTRADO", "El registro de inventario no existe.", 404);

    const actualizado = await tx.inventario.update({
      where: { id: inventarioId },
      data: { stockMinimo },
    });

    await tx.actividadUsuario.create({
      data: {
        usuarioId: usuario.id,
        sucursalId: inv.sucursalId,
        accion: "INVENTARIO_MINIMO_ACTUALIZADO",
        entidadTipo: "Inventario",
        entidadId: inv.id,
        detalle: {
          productoId: inv.productoId,
          stockMinimoAnterior: inv.stockMinimo,
          stockMinimoNuevo: stockMinimo,
        },
      },
    });

    await evaluarAlertaStock(tx, actualizado);

    return tx.inventario.findUnique({
      where: { id: inventarioId },
      include: {
        producto: { select: { id: true, nombre: true, sku: true, slug: true } },
        sucursal: { select: { id: true, nombre: true, slug: true } },
      },
    });
  });
}
