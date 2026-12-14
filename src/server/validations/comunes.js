// Campos Zod reutilizables con mensajes claros por campo.
//
// Se comparten entre autenticación, administración, productos, reservas y
// ventas para que el navegador y el servidor apliquen las mismas reglas.

import { z } from "zod";

import {
  MENSAJE_NOMBRE,
  MENSAJE_TELEFONO,
  PATRON_TELEFONO,
  errorNombre,
} from "../../lib/validaciones.js";
import { detectarLenguajeOfensivo, MENSAJE_NOTAS_OFENSIVAS } from "../../lib/filtro-contenido.js";

export const campoNombre = (mensaje = MENSAJE_NOMBRE) =>
  z
    .string({ error: "Escribe el nombre." })
    .trim()
    .min(1, "Escribe el nombre.")
    .max(120, "El nombre no puede superar los 120 caracteres.")
    .refine((valor) => errorNombre(valor) === null, {
      message: mensaje,
    });

export const campoNombreOpcional = () =>
  z
    .string()
    .trim()
    .max(120, "El nombre no puede superar los 120 caracteres.")
    .refine((valor) => valor === "" || errorNombre(valor) === null, {
      message: MENSAJE_NOMBRE,
    })
    .optional()
    .nullable();

export const campoTelefono = () =>
  z
    .string({ error: "Escribe el número de teléfono." })
    .trim()
    .min(1, "Escribe el número de teléfono.")
    .regex(PATRON_TELEFONO, MENSAJE_TELEFONO);

export const campoTelefonoOpcional = () =>
  z
    .union([z.literal(""), z.null(), z.string().trim().regex(PATRON_TELEFONO, MENSAJE_TELEFONO)])
    .optional();

export const campoContrasena = () =>
  z
    .string({ error: "Escribe una contraseña." })
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .max(200, "La contraseña no puede superar los 200 caracteres.")
    .regex(/[A-Z]/, "La contraseña debe incluir al menos una mayúscula.")
    .regex(/[a-z]/, "La contraseña debe incluir al menos una minúscula.")
    .regex(/[0-9]|[^A-Za-z0-9]/, "La contraseña debe incluir al menos un número o un carácter especial.");

export const campoEmail = () =>
  z
    .string({ error: "Escribe el correo." })
    .trim()
    .min(1, "Escribe el correo.")
    .pipe(z.email("Escribe un correo válido (ejemplo@dominio.com)."))
    .transform((valor) => valor.toLowerCase());

// Entero escrito a mano: "Solo números enteros." en lugar de mensajes técnicos.
export const campoEntero = ({ minimo = 0, mensaje = "Solo números enteros." } = {}) =>
  z.coerce
    .number({ error: mensaje })
    .int(mensaje)
    .min(minimo, minimo > 0 ? `Debe ser mayor o igual a ${minimo}.` : "No puede ser negativo.");

// Valor monetario: acepta número o texto con coma/punto decimal.
export const campoMoneda = ({ mensaje = "Solo números (usa punto para decimales)." } = {}) =>
  z.preprocess(
    (valor) => (typeof valor === "string" ? valor.trim().replace(",", ".") : valor),
    z.coerce
      .number({ error: mensaje })
      .nonnegative("El precio no puede ser negativo.")
      .max(9_999_999_999, "El precio es demasiado alto."),
  );

export const campoNotas = () =>
  z
    .string()
    .trim()
    .max(1000, "Las notas no pueden superar los 1000 caracteres.")
    .refine((valor) => !detectarLenguajeOfensivo(valor), {
      message: MENSAJE_NOTAS_OFENSIVAS,
    })
    .optional()
    .nullable();
