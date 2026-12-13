// Servicio de auditoría: actividad general e historiales.

import { db } from "../db/prisma.js";

export async function registrarActividad({
  usuarioId = null,
  sucursalId = null,
  accion,
  entidadTipo = null,
  entidadId = null,
  detalle = null,
}) {
  return db.actividadUsuario.create({
    data: { usuarioId, sucursalId, accion, entidadTipo, entidadId, detalle },
  });
}

export async function listarHistorialProductos({ productoId, pagina = 1, limite = 20 }) {
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 20));

  const where = productoId ? { productoId } : {};

  const [total, historiales] = await Promise.all([
    db.historialProducto.count({ where }),
    db.historialProducto.findMany({
      where,
      include: {
        producto: { select: { id: true, nombre: true, slug: true } },
        usuario: { select: { id: true, nombre: true, email: true } },
      },
      orderBy: { creadaEn: "desc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: historiales.map((h) => ({
      id: h.id,
      productoId: h.productoId,
      producto: h.producto ? { id: h.producto.id, nombre: h.producto.nombre, slug: h.producto.slug } : undefined,
      usuario: h.usuario ? { id: h.usuario.id, nombre: h.usuario.nombre, email: h.usuario.email } : undefined,
      accion: h.accion,
      antes: h.antes,
      despues: h.despues,
      creadaEn: h.creadaEn,
    })),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}

export async function listarMovimientos({ productoId, sucursalId, tipo, pagina = 1, limite = 20 }) {
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 20));

  const where = {};
  if (productoId) where.productoId = productoId;
  if (sucursalId) where.sucursalId = sucursalId;
  if (tipo) where.tipo = tipo;

  const [total, movimientos] = await Promise.all([
    db.movimientoInventario.count({ where }),
    db.movimientoInventario.findMany({
      where,
      include: {
        producto: { select: { id: true, nombre: true, sku: true } },
        sucursal: { select: { id: true, nombre: true } },
        usuario: { select: { id: true, nombre: true } },
      },
      orderBy: { creadaEn: "desc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: movimientos.map((m) => ({
      id: m.id,
      productoId: m.productoId,
      producto: m.producto ? { id: m.producto.id, nombre: m.producto.nombre, sku: m.producto.sku } : undefined,
      sucursalId: m.sucursalId,
      sucursal: m.sucursal ? { id: m.sucursal.id, nombre: m.sucursal.nombre } : undefined,
      usuario: m.usuario ? { id: m.usuario.id, nombre: m.usuario.nombre } : undefined,
      reservaId: m.reservaId,
      ventaId: m.ventaId,
      tipo: m.tipo,
      deltaStock: m.deltaStock,
      deltaReservado: m.deltaReservado,
      stockAnterior: m.stockAnterior,
      stockPosterior: m.stockPosterior,
      reservadoAnterior: m.reservadoAnterior,
      reservadoPosterior: m.reservadoPosterior,
      motivo: m.motivo,
      creadaEn: m.creadaEn,
    })),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}

export async function listarActividad({ usuarioId, sucursalId, pagina = 1, limite = 20 }) {
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 20));

  const where = {};
  if (usuarioId) where.usuarioId = usuarioId;
  if (sucursalId) where.sucursalId = sucursalId;

  const [total, actividades] = await Promise.all([
    db.actividadUsuario.count({ where }),
    db.actividadUsuario.findMany({
      where,
      include: {
        usuario: { select: { id: true, nombre: true, email: true } },
        sucursal: { select: { id: true, nombre: true } },
      },
      orderBy: { creadaEn: "desc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: actividades.map((a) => ({
      id: a.id,
      usuarioId: a.usuarioId,
      usuario: a.usuario ? { id: a.usuario.id, nombre: a.usuario.nombre, email: a.usuario.email } : undefined,
      sucursalId: a.sucursalId,
      sucursal: a.sucursal ? { id: a.sucursal.id, nombre: a.sucursal.nombre } : undefined,
      accion: a.accion,
      entidadTipo: a.entidadTipo,
      entidadId: a.entidadId,
      detalle: a.detalle,
      creadaEn: a.creadaEn,
    })),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}
