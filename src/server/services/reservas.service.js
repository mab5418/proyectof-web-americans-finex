// Servicio de reservas: creación pública, seguimiento y transiciones.

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import { aTexto, dinero, sumar } from "../../lib/dinero.js";
import { precioAplicable } from "../../lib/precios.js";
import { generarCodigoPublico } from "../../lib/codigos.js";
import { mensajeReserva, enlaceWhatsApp } from "../../lib/whatsapp.js";
import {
  RolUsuario,
  EstadoReserva,
  TipoMovimientoInventario,
  TipoNotificacion,
  PrioridadNotificacion,
  TRANSICIONES_RESERVA,
} from "../../lib/constantes.js";
import { registrarMovimiento, evaluarAlertaStock } from "./inventario.service.js";
import { registrarActividad } from "./auditoria.service.js";

function serializarItem(i) {
  return {
    id: i.id,
    productoId: i.productoId,
    productoNombre: i.productoNombre,
    sku: i.sku,
    cantidad: i.cantidad,
    tipoPrecio: i.tipoPrecio,
    precioUnitario: Number(i.precioUnitario),
    cantidadMinimaMayor: i.cantidadMinimaMayor,
    subtotal: Number(i.subtotal),
  };
}

function serializarReserva(r) {
  return {
    id: r.id,
    codigo: r.codigo,
    sucursalId: r.sucursalId,
    sucursal: r.sucursal
      ? { id: r.sucursal.id, nombre: r.sucursal.nombre, slug: r.sucursal.slug, direccion: r.sucursal.direccion, ciudad: r.sucursal.ciudad }
      : undefined,
    clienteNombre: r.clienteNombre,
    clienteTelefono: r.clienteTelefono,
    estado: r.estado,
    total: Number(r.total),
    moneda: r.moneda,
    notas: r.notas,
    motivoCancelacion: r.motivoCancelacion,
    listaEn: r.listaEn,
    completadaEn: r.completadaEn,
    canceladaEn: r.canceladaEn,
    creadaEn: r.creadaEn,
    items: (r.items ?? []).map(serializarItem),
  };
}

// Seguimiento público: no expone datos privados innecesarios.
function serializarReservaPublica(r) {
  const completa = serializarReserva(r);
  return {
    codigo: completa.codigo,
    estado: completa.estado,
    sucursal: completa.sucursal,
    clienteNombre: completa.clienteNombre,
    total: completa.total,
    moneda: completa.moneda,
    listaEn: completa.listaEn,
    completadaEn: completa.completadaEn,
    canceladaEn: completa.canceladaEn,
    creadaEn: completa.creadaEn,
    items: completa.items.map(({ productoNombre, cantidad, tipoPrecio, precioUnitario, subtotal }) => ({
      productoNombre,
      cantidad,
      tipoPrecio,
      precioUnitario,
      subtotal,
    })),
  };
}

// Crea una reserva: recalcula precios, valida stock y reserva en una transacción.
export async function crearReserva(datos) {
  const codigo = generarCodigoPublico();

  const reserva = await db.$transaction(async (tx) => {
    const sucursal = await tx.sucursal.findFirst({ where: { id: datos.sucursalId, activo: true } });
    if (!sucursal) throw new ErrorApi("SUCURSAL_INVALIDA", "La sucursal no existe o está inactiva.", 404);

    const ids = datos.items.map((i) => i.productoId);
    const productos = await tx.producto.findMany({
      where: { id: { in: ids }, activo: true, eliminadoEn: null },
    });
    const porId = new Map(productos.map((p) => [p.id, p]));

    const lineas = datos.items.map((item) => {
      const producto = porId.get(item.productoId);
      if (!producto) throw new ErrorApi("PRODUCTO_INVALIDO", "Uno de los productos no está disponible.", 400);

      const { tipoPrecio, precioUnitario } = precioAplicable({
        cantidad: item.cantidad,
        precioMenor: producto.precioMenor,
        precioMayor: producto.precioMayor,
        cantidadMinimaMayor: producto.cantidadMinimaMayor,
      });

      return {
        productoId: producto.id,
        productoNombre: producto.nombre,
        sku: producto.sku,
        cantidad: item.cantidad,
        tipoPrecio,
        precioUnitario,
        cantidadMinimaMayor: producto.cantidadMinimaMayor,
        subtotal: dinero(precioUnitario).times(item.cantidad),
      };
    });

    const total = sumar(...lineas.map((l) => l.subtotal));

    const creada = await tx.reserva.create({
      data: {
        codigo,
        sucursalId: sucursal.id,
        clienteNombre: datos.clienteNombre,
        clienteTelefono: datos.clienteTelefono,
        notas: datos.notas ?? null,
        estado: EstadoReserva.PENDIENTE,
        total: aTexto(total),
      },
    });

    await tx.reservaItem.createMany({
      data: lineas.map((l) => ({
        reservaId: creada.id,
        productoId: l.productoId,
        productoNombre: l.productoNombre,
        sku: l.sku,
        cantidad: l.cantidad,
        tipoPrecio: l.tipoPrecio,
        precioUnitario: aTexto(l.precioUnitario),
        cantidadMinimaMayor: l.cantidadMinimaMayor,
        subtotal: aTexto(l.subtotal),
      })),
    });

    for (const linea of lineas) {
      const inv = await tx.inventario.findUnique({
        where: { productoId_sucursalId: { productoId: linea.productoId, sucursalId: sucursal.id } },
      });

      if (!inv) {
        throw new ErrorApi("SIN_INVENTARIO", `"${linea.productoNombre}" no tiene inventario en esta sucursal.`, 409);
      }

      if (inv.stockActual - inv.stockReservado < linea.cantidad) {
        throw new ErrorApi("STOCK_INSUFICIENTE", `Stock insuficiente para "${linea.productoNombre}".`, 409);
      }

      const actualizado = await tx.inventario.updateMany({
        where: {
          productoId: linea.productoId,
          sucursalId: sucursal.id,
          stockReservado: inv.stockReservado,
          stockActual: { gte: inv.stockReservado + linea.cantidad },
        },
        data: { stockReservado: { increment: linea.cantidad } },
      });

      if (actualizado.count === 0) {
        throw new ErrorApi("STOCK_INSUFICIENTE", `Stock insuficiente para "${linea.productoNombre}".`, 409);
      }

      await registrarMovimiento(tx, {
        productoId: linea.productoId,
        sucursalId: sucursal.id,
        reservaId: creada.id,
        tipo: TipoMovimientoInventario.RESERVA,
        deltaStock: 0,
        deltaReservado: linea.cantidad,
        stockAnterior: inv.stockActual,
        stockPosterior: inv.stockActual,
        reservadoAnterior: inv.stockReservado,
        reservadoPosterior: inv.stockReservado + linea.cantidad,
      });

      await evaluarAlertaStock(tx, { ...inv, stockReservado: inv.stockReservado + linea.cantidad });
    }

    await tx.notificacion.create({
      data: {
        tipo: TipoNotificacion.RESERVA_NUEVA,
        prioridad: PrioridadNotificacion.MEDIA,
        titulo: "Nueva reserva",
        mensaje: `Se registró la reserva ${codigo}.`,
        rolDestino: RolUsuario.ADMIN,
        sucursalId: sucursal.id,
        reservaId: creada.id,
        urlDestino: "/admin/notificaciones",
      },
    });

    return tx.reserva.findUnique({
      where: { id: creada.id },
      include: { items: true, sucursal: true },
    });
  });

  await registrarActividad({
    sucursalId: reserva.sucursalId,
    accion: "RESERVA_CREADA",
    entidadTipo: "Reserva",
    entidadId: reserva.id,
    detalle: { codigo: reserva.codigo },
  });

  const completa = serializarReserva(reserva);
  return {
    ...completa,
    enlaceWhatsApp: enlaceWhatsApp(mensajeReserva(reserva)),
  };
}

export async function obtenerReservaPorCodigo(codigo) {
  const reserva = await db.reserva.findUnique({
    where: { codigo },
    include: { items: true, sucursal: true },
  });

  if (!reserva) throw new ErrorApi("NO_ENCONTRADO", "El código de seguimiento no existe.", 404);
  return serializarReservaPublica(reserva);
}

export async function listarReservasPorSucursal(sucursalId, { estado, q, pagina = 1, limite = 20 } = {}) {
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 20));

  const where = { sucursalId };
  if (estado) where.estado = estado;
  if (q) {
    where.OR = [
      { codigo: { contains: q, mode: "insensitive" } },
      { clienteNombre: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, reservas] = await Promise.all([
    db.reserva.count({ where }),
    db.reserva.findMany({
      where,
      include: { items: true, sucursal: true },
      orderBy: { creadaEn: "desc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: reservas.map(serializarReserva),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}

// Transición manual del vendedor: a "Listo para entrega" o "Cancelada".
export async function transicionarReserva(id, { estado, motivoCancelacion }, usuario) {
  const reserva = await db.$transaction(async (tx) => {
    const actual = await tx.reserva.findUnique({
      where: { id },
      include: { items: true, sucursal: true },
    });

    if (!actual) throw new ErrorApi("NO_ENCONTRADO", "La reserva no existe.", 404);

    if (usuario.rol !== RolUsuario.ADMIN && usuario.sucursalId !== actual.sucursalId) {
      throw new ErrorApi("PROHIBIDO", "No tiene acceso a esta reserva.", 403);
    }

    const permitidas = TRANSICIONES_RESERVA[actual.estado] ?? [];
    if (!permitidas.includes(estado)) {
      throw new ErrorApi("TRANSICION_INVALIDA", "La transición de estado no está permitida.", 409);
    }

    if (estado === EstadoReserva.LISTA_ENTREGA) {
      await tx.reserva.update({
        where: { id },
        data: { estado: EstadoReserva.LISTA_ENTREGA, listaEn: new Date() },
      });
    } else if (estado === EstadoReserva.CANCELADA) {
      for (const item of actual.items) {
        const inv = await tx.inventario.findUnique({
          where: { productoId_sucursalId: { productoId: item.productoId, sucursalId: actual.sucursalId } },
        });

        if (!inv) continue;

        await tx.inventario.update({
          where: { id: inv.id },
          data: { stockReservado: { decrement: item.cantidad } },
        });

        await registrarMovimiento(tx, {
          productoId: item.productoId,
          sucursalId: actual.sucursalId,
          reservaId: actual.id,
          usuarioId: usuario.id,
          tipo: TipoMovimientoInventario.LIBERACION_RESERVA,
          deltaStock: 0,
          deltaReservado: -item.cantidad,
          stockAnterior: inv.stockActual,
          stockPosterior: inv.stockActual,
          reservadoAnterior: inv.stockReservado,
          reservadoPosterior: inv.stockReservado - item.cantidad,
        });

        await evaluarAlertaStock(tx, { ...inv, stockReservado: inv.stockReservado - item.cantidad });
      }

      await tx.reserva.update({
        where: { id },
        data: {
          estado: EstadoReserva.CANCELADA,
          canceladaEn: new Date(),
          motivoCancelacion: motivoCancelacion ?? null,
        },
      });
    }

    return tx.reserva.findUnique({
      where: { id },
      include: { items: true, sucursal: true },
    });
  });

  await registrarActividad({
    usuarioId: usuario.id,
    sucursalId: reserva.sucursalId,
    accion: "RESERVA_ESTADO",
    entidadTipo: "Reserva",
    entidadId: reserva.id,
    detalle: { codigo: reserva.codigo, estado },
  });

  return serializarReserva(reserva);
}
