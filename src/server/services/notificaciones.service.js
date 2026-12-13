// Servicio de notificaciones.

import { db } from "../db/prisma.js";
import { RolUsuario } from "../../lib/constantes.js";

// Crea una notificación dentro de una transacción (tx) o con el cliente global.
export async function crearNotificacion(tx, datos) {
  return tx.notificacion.create({ data: datos });
}

// Lista las notificaciones relevantes para un administrador.
export async function listarNotificaciones({ usuarioId, sucursalId, soloActivas = false, pagina = 1, limite = 20 }) {
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 20));

  const where = { OR: [{ rolDestino: RolUsuario.ADMIN }, { rolDestino: null }] };
  if (usuarioId) where.OR.push({ usuarioDestinoId: usuarioId });
  if (sucursalId) where.sucursalId = sucursalId;
  if (soloActivas) where.resueltaEn = null;

  const [total, notificaciones] = await Promise.all([
    db.notificacion.count({ where }),
    db.notificacion.findMany({
      where,
      include: { lecturas: { where: { usuarioId } } },
      orderBy: { creadaEn: "desc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: notificaciones.map((n) => ({
      id: n.id,
      tipo: n.tipo,
      prioridad: n.prioridad,
      titulo: n.titulo,
      mensaje: n.mensaje,
      rolDestino: n.rolDestino,
      sucursalId: n.sucursalId,
      productoId: n.productoId,
      reservaId: n.reservaId,
      urlDestino: n.urlDestino,
      resueltaEn: n.resueltaEn,
      leida: n.lecturas.length > 0,
      creadaEn: n.creadaEn,
    })),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}

export async function contarNoLeidas(usuarioId) {
  const notificaciones = await db.notificacion.findMany({
    where: { OR: [{ rolDestino: RolUsuario.ADMIN }, { rolDestino: null }, { usuarioDestinoId: usuarioId }] },
    select: { id: true, lecturas: { where: { usuarioId }, select: { usuarioId: true } } },
  });

  return notificaciones.filter((n) => n.lecturas.length === 0).length;
}

export async function marcarLeida(notificacionId, usuarioId) {
  await db.notificacionLectura.upsert({
    where: { notificacionId_usuarioId: { notificacionId, usuarioId } },
    update: {},
    create: { notificacionId, usuarioId },
  });

  return db.notificacion.findUnique({ where: { id: notificacionId } });
}
