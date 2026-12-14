// Servicio de calificaciones del sistema.
//
// Solo se publican las calificaciones visibles. El promedio y el total se
// calculan sobre todas las visibles, no solo sobre las devueltas en la lista.

import { db } from "../db/prisma.js";

const CAMPOS_PUBLICOS = {
  id: true,
  nombreCliente: true,
  estrellas: true,
  comentario: true,
  creadaEn: true,
};

function serializar(calificacion) {
  return {
    id: calificacion.id,
    nombreCliente: calificacion.nombreCliente,
    estrellas: calificacion.estrellas,
    comentario: calificacion.comentario,
    creadaEn: calificacion.creadaEn,
  };
}

export async function listarCalificacionesPublicas() {
  const [calificaciones, resumen] = await Promise.all([
    db.calificacionCliente.findMany({
      where: { visible: true },
      orderBy: { creadaEn: "desc" },
      select: CAMPOS_PUBLICOS,
    }),
    db.calificacionCliente.aggregate({
      where: { visible: true },
      _avg: { estrellas: true },
      _count: { _all: true },
    }),
  ]);

  const promedio = resumen._avg.estrellas
    ? Math.round(resumen._avg.estrellas * 10) / 10
    : 0;

  return {
    calificaciones: calificaciones.map(serializar),
    promedio,
    total: resumen._count._all,
  };
}

export async function crearCalificacion(datos) {
  const calificacion = await db.calificacionCliente.create({
    data: {
      nombreCliente: datos.nombreCliente,
      estrellas: datos.estrellas,
      comentario: datos.comentario,
    },
    select: CAMPOS_PUBLICOS,
  });

  return serializar(calificacion);
}
