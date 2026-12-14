// Calificaciones públicas del sistema: consulta y creación.
//
// GET  /api/v1/calificaciones -> { data: [...], meta: { promedio, total } }
// POST /api/v1/calificaciones -> 201 { data: calificación } | 400 validación

import { connection } from "next/server";

import { controlador, ErrorApi } from "@/server/api/errores.js";
import { creado, lista } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { esquemaCrearCalificacion } from "@/server/validations/calificaciones.js";
import {
  crearCalificacion,
  listarCalificacionesPublicas,
} from "@/server/services/calificaciones.service.js";

export const GET = controlador(async () => {
  // Depende de la base de datos: debe ejecutarse en cada petición, no en el build.
  await connection();

  const { calificaciones, promedio, total } = await listarCalificacionesPublicas();
  return lista(calificaciones, { promedio, total });
});

export const POST = controlador(async (request) => {
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  const validado = esquemaCrearCalificacion.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi(
      "VALIDACION",
      "Revisa los datos de tu calificación.",
      400,
      detallesDeZod(validado),
    );
  }

  return creado(await crearCalificacion(validado.data));
});
