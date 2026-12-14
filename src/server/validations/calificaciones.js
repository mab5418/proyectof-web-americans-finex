// Validación de las calificaciones públicas del sistema.
//
// El nombre reutiliza el patrón compartido (letras Unicode: tildes y ñ).
// El comentario pasa por el filtro de lenguaje ofensivo del proyecto.

import { z } from "zod";

import { MENSAJE_NOMBRE, errorNombre } from "../../lib/validaciones.js";
import {
  MENSAJE_COMENTARIO_OFENSIVO,
  detectarLenguajeOfensivo,
} from "../../lib/filtro-contenido.js";

export const MINIMO_COMENTARIO = 10;
export const MAXIMO_COMENTARIO = 500;

export const esquemaCrearCalificacion = z.object({
  nombreCliente: z
    .string({ error: "Escribe tu nombre." })
    .trim()
    .min(1, "Escribe tu nombre.")
    .max(120, "El nombre no puede superar los 120 caracteres.")
    .refine((valor) => errorNombre(valor) === null, { message: MENSAJE_NOMBRE }),
  estrellas: z.coerce
    .number({ error: "Elige entre 1 y 5 estrellas." })
    .int("Las estrellas deben ser un número entero.")
    .min(1, "Elige al menos 1 estrella.")
    .max(5, "La calificación máxima es de 5 estrellas."),
  comentario: z
    .string({ error: "Escribe tu comentario." })
    .trim()
    .min(1, "Escribe tu comentario.")
    .min(MINIMO_COMENTARIO, `El comentario debe tener al menos ${MINIMO_COMENTARIO} caracteres.`)
    .max(MAXIMO_COMENTARIO, `El comentario no puede superar los ${MAXIMO_COMENTARIO} caracteres.`)
    .refine((valor) => !detectarLenguajeOfensivo(valor), {
      message: MENSAJE_COMENTARIO_OFENSIVO,
    }),
});
