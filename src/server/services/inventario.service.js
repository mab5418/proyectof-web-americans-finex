// Servicio de inventario: consultas, ajustes, reservas y alertas de stock.

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import {
  RolUsuario,
  TipoMovimientoInventario,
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

// Ajusta el stock (valor absoluto) y el stock mínimo, con movimiento auditable.
export async function ajustarStock(inventarioId, { stockActual, stockMinimo, motivo }, usuario) {
  return db.$transaction(async (tx) => {
    const inv = await tx.inventario.findUnique({ where: { id: inventarioId } });
    if (!inv) throw new ErrorApi("NO_ENCONTRADO", "El registro de inventario no existe.", 404);

    const nuevoStock = stockActual;
    const delta = nuevoStock - inv.stockActual;
    const nuevoMinimo = stockMinimo !== undefined ? stockMinimo : inv.stockMinimo;

    const actualizado = await tx.inventario.update({
      where: { id: inventarioId },
      data: { stockActual: nuevoStock, stockMinimo: nuevoMinimo },
    });

    await registrarMovimiento(tx, {
      productoId: inv.productoId,
      sucursalId: inv.sucursalId,
      usuarioId: usuario.id,
      tipo: delta > 0 ? TipoMovimientoInventario.ENTRADA : TipoMovimientoInventario.AJUSTE,
      deltaStock: delta,
      deltaReservado: 0,
      stockAnterior: inv.stockActual,
      stockPosterior: nuevoStock,
      reservadoAnterior: inv.stockReservado,
      reservadoPosterior: inv.stockReservado,
      motivo: motivo ?? "Ajuste manual de stock",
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
