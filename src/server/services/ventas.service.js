// Servicio de ventas: venta de mostrador y confirmación de reserva.

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import { aTexto, dinero, sumar } from "../../lib/dinero.js";
import { precioAplicable } from "../../lib/precios.js";
import { generarCodigoPublico } from "../../lib/codigos.js";
import {
  RolUsuario,
  EstadoReserva,
  OrigenVenta,
  TipoMovimientoInventario,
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
    precioUnitario: Number(i.precioUnitario),
    subtotal: Number(i.subtotal),
  };
}

function serializarVenta(v) {
  return {
    id: v.id,
    codigo: v.codigo,
    sucursalId: v.sucursalId,
    sucursal: v.sucursal ? { id: v.sucursal.id, nombre: v.sucursal.nombre, slug: v.sucursal.slug } : undefined,
    vendedorId: v.vendedorId,
    vendedor: v.vendedor ? { id: v.vendedor.id, nombre: v.vendedor.nombre } : undefined,
    reservaId: v.reservaId,
    origen: v.origen,
    clienteNombre: v.clienteNombre,
    clienteTelefono: v.clienteTelefono,
    metodoPago: v.metodoPago,
    total: Number(v.total),
    moneda: v.moneda,
    pagadoYEntregadoEn: v.pagadoYEntregadoEn,
    creadaEn: v.creadaEn,
    items: (v.items ?? []).map(serializarItem),
  };
}

// Cálculo de líneas a partir de los productos indicados (snapshots).
function calcularLineas(datos, productos) {
  const porId = new Map(productos.map((p) => [p.id, p]));

  return datos.items.map((item) => {
    const producto = porId.get(item.productoId);
    if (!producto) throw new ErrorApi("PRODUCTO_INVALIDO", "Uno de los productos no está disponible.", 400);

    const { tipoPrecio, precioUnitario } = precioAplicable(producto.precio);

    return {
      productoId: producto.id,
      productoNombre: producto.nombre,
      sku: producto.sku,
      cantidad: item.cantidad,
      tipoPrecio,
      precioUnitario,
      subtotal: dinero(precioUnitario).times(item.cantidad),
    };
  });
}

// Venta directa de mostrador: descuenta stockActual en una transacción.
export async function crearVentaMostrador(datos, usuario) {
  const ventaId = await db.$transaction(async (tx) => {
    if (usuario.rol !== RolUsuario.ADMIN && !usuario.sucursalId) {
      throw new ErrorApi(
        "SIN_SUCURSAL",
        "Tu usuario no tiene una sucursal asignada. Pide al administrador que la asigne.",
        403,
      );
    }

    const sucursalId = usuario.rol === RolUsuario.ADMIN ? datos.sucursalId : usuario.sucursalId;
    const sucursal = await tx.sucursal.findFirst({ where: { id: sucursalId, activo: true } });
    if (!sucursal) throw new ErrorApi("SUCURSAL_INVALIDA", "La sucursal no existe o está inactiva.", 404);

    const ids = datos.items.map((i) => i.productoId);
    const productos = await tx.producto.findMany({
      where: { id: { in: ids }, activo: true, eliminadoEn: null },
    });

    const lineas = calcularLineas(datos, productos);
    const total = sumar(...lineas.map((l) => l.subtotal));
    const codigo = generarCodigoPublico();

    const creada = await tx.venta.create({
      data: {
        codigo,
        sucursalId: sucursal.id,
        vendedorId: usuario.id,
        origen: OrigenVenta.MOSTRADOR,
        clienteNombre: datos.clienteNombre?.trim() || null,
        clienteTelefono: datos.clienteTelefono?.trim() || null,
        metodoPago: datos.metodoPago,
        total: aTexto(total),
      },
    });

    await tx.ventaItem.createMany({
      data: lineas.map((l) => ({
        ventaId: creada.id,
        productoId: l.productoId,
        productoNombre: l.productoNombre,
        sku: l.sku,
        cantidad: l.cantidad,
        tipoPrecio: l.tipoPrecio,
        precioUnitario: aTexto(l.precioUnitario),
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

      const actualizado = await tx.inventario.updateMany({
        where: {
          productoId: linea.productoId,
          sucursalId: sucursal.id,
          stockReservado: inv.stockReservado,
          stockActual: { gte: inv.stockReservado + linea.cantidad },
        },
        data: { stockActual: { decrement: linea.cantidad } },
      });

      if (actualizado.count === 0) {
        throw new ErrorApi("STOCK_INSUFICIENTE", `Stock insuficiente para "${linea.productoNombre}".`, 409);
      }

      await registrarMovimiento(tx, {
        productoId: linea.productoId,
        sucursalId: sucursal.id,
        ventaId: creada.id,
        usuarioId: usuario.id,
        tipo: TipoMovimientoInventario.VENTA,
        deltaStock: -linea.cantidad,
        deltaReservado: 0,
        stockAnterior: inv.stockActual,
        stockPosterior: inv.stockActual - linea.cantidad,
        reservadoAnterior: inv.stockReservado,
        reservadoPosterior: inv.stockReservado,
      });

      await evaluarAlertaStock(tx, { ...inv, stockActual: inv.stockActual - linea.cantidad });
    }

    return creada.id;
  }, { maxWait: 10000, timeout: 20000 });

  const venta = await db.venta.findUnique({
    where: { id: ventaId },
    include: {
      items: true,
      sucursal: true,
      vendedor: { select: { id: true, nombre: true } },
    },
  });

  await registrarActividad({
    usuarioId: usuario.id,
    sucursalId: venta.sucursalId,
    accion: "VENTA_MOSTRADOR",
    entidadTipo: "Venta",
    entidadId: venta.id,
    detalle: { codigo: venta.codigo },
  });

  return serializarVenta(venta);
}

// Confirma una reserva: crea la venta y descuenta stockActual y stockReservado.
export async function confirmarReserva(reservaId, metodoPago, usuario) {
  const ventaId = await db.$transaction(async (tx) => {
    const reserva = await tx.reserva.findUnique({
      where: { id: reservaId },
      include: { items: true, sucursal: true },
    });

    if (!reserva) throw new ErrorApi("NO_ENCONTRADO", "La reserva no existe.", 404);

    if (usuario.rol !== RolUsuario.ADMIN && usuario.sucursalId !== reserva.sucursalId) {
      throw new ErrorApi("PROHIBIDO", "No tiene acceso a esta reserva.", 403);
    }

    if (reserva.estado !== EstadoReserva.PENDIENTE && reserva.estado !== EstadoReserva.LISTA_ENTREGA) {
      throw new ErrorApi("TRANSICION_INVALIDA", "La reserva ya fue completada o cancelada.", 409);
    }

    const codigo = generarCodigoPublico();

    const creada = await tx.venta.create({
      data: {
        codigo,
        sucursalId: reserva.sucursalId,
        vendedorId: usuario.id,
        reservaId: reserva.id,
        origen: OrigenVenta.RESERVA,
        clienteNombre: reserva.clienteNombre,
        clienteTelefono: reserva.clienteTelefono,
        metodoPago,
        total: aTexto(reserva.total),
      },
    });

    await tx.ventaItem.createMany({
      data: reserva.items.map((item) => ({
        ventaId: creada.id,
        productoId: item.productoId,
        productoNombre: item.productoNombre,
        sku: item.sku,
        cantidad: item.cantidad,
        tipoPrecio: item.tipoPrecio,
        precioUnitario: aTexto(item.precioUnitario),
        subtotal: aTexto(item.subtotal),
      })),
    });

    for (const item of reserva.items) {
      const inv = await tx.inventario.findUnique({
        where: { productoId_sucursalId: { productoId: item.productoId, sucursalId: reserva.sucursalId } },
      });

      if (!inv) {
        throw new ErrorApi("SIN_INVENTARIO", "No se encontró el inventario del producto.", 409);
      }

      const actualizado = await tx.inventario.updateMany({
        where: {
          productoId: item.productoId,
          sucursalId: reserva.sucursalId,
          stockActual: { gte: item.cantidad },
          stockReservado: { gte: item.cantidad },
        },
        data: {
          stockActual: { decrement: item.cantidad },
          stockReservado: { decrement: item.cantidad },
        },
      });

      if (actualizado.count === 0) {
        throw new ErrorApi("STOCK_INSUFICIENTE", "Stock insuficiente para confirmar la reserva.", 409);
      }

      await registrarMovimiento(tx, {
        productoId: item.productoId,
        sucursalId: reserva.sucursalId,
        reservaId: reserva.id,
        ventaId: creada.id,
        usuarioId: usuario.id,
        tipo: TipoMovimientoInventario.VENTA,
        deltaStock: -item.cantidad,
        deltaReservado: -item.cantidad,
        stockAnterior: inv.stockActual,
        stockPosterior: inv.stockActual - item.cantidad,
        reservadoAnterior: inv.stockReservado,
        reservadoPosterior: inv.stockReservado - item.cantidad,
      });

      await evaluarAlertaStock(tx, {
        ...inv,
        stockActual: inv.stockActual - item.cantidad,
        stockReservado: inv.stockReservado - item.cantidad,
      });
    }

    await tx.reserva.update({
      where: { id: reserva.id },
      data: { estado: EstadoReserva.COMPLETADA, completadaEn: new Date() },
    });

    return creada.id;
  }, { maxWait: 10000, timeout: 20000 });

  const venta = await db.venta.findUnique({
    where: { id: ventaId },
    include: {
      items: true,
      sucursal: true,
      vendedor: { select: { id: true, nombre: true } },
      reserva: true,
    },
  });

  await registrarActividad({
    usuarioId: usuario.id,
    sucursalId: venta.sucursalId,
    accion: "VENTA_RESERVA",
    entidadTipo: "Venta",
    entidadId: venta.id,
    detalle: { codigo: venta.codigo, reservaId: venta.reservaId },
  });

  return serializarVenta(venta);
}

export async function obtenerVentaPorId(id, usuario) {
  const venta = await db.venta.findUnique({
    where: { id },
    include: {
      items: true,
      sucursal: true,
      vendedor: { select: { id: true, nombre: true } },
      reserva: true,
    },
  });

  if (!venta) throw new ErrorApi("NO_ENCONTRADO", "La venta no existe.", 404);

  if (usuario.rol !== RolUsuario.ADMIN && usuario.sucursalId !== venta.sucursalId) {
    throw new ErrorApi("PROHIBIDO", "No tiene acceso a esta venta.", 403);
  }

  return serializarVenta(venta);
}

export async function listarVentas({ sucursalId, vendedorId, desde, hasta, pagina = 1, limite = 20 } = {}) {
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 20));

  const where = {};
  if (sucursalId) where.sucursalId = sucursalId;
  if (vendedorId) where.vendedorId = vendedorId;
  if (desde || hasta) {
    where.creadaEn = {};
    if (desde) where.creadaEn.gte = new Date(desde);
    if (hasta) where.creadaEn.lte = new Date(hasta);
  }

  const [total, ventas] = await Promise.all([
    db.venta.count({ where }),
    db.venta.findMany({
      where,
      include: {
        items: true,
        sucursal: true,
        vendedor: { select: { id: true, nombre: true } },
      },
      orderBy: { creadaEn: "desc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: ventas.map(serializarVenta),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}
