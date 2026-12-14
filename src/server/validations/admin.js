// Validación de recursos administrativos (vendedores, sucursales, categorías e
// inventario).

import { z } from "zod";
import { RolUsuario, EstadoUsuario } from "../../lib/constantes.js";
import { CIUDADES_BOLIVIA } from "../../lib/ciudades-bolivia.js";
import {
  campoContrasena,
  campoEmail,
  campoEntero,
  campoNombre,
  campoTelefono,
  campoTelefonoOpcional,
} from "./comunes.js";

export const esquemaCrearVendedor = z.object({
  nombre: campoNombre(),
  email: campoEmail(),
  telefono: campoTelefonoOpcional(),
  sucursalId: z.string().uuid("Selecciona una sucursal válida."),
  contrasena: campoContrasena().optional(),
});

export const esquemaActualizarVendedor = z.object({
  nombre: campoNombre().optional(),
  telefono: campoTelefonoOpcional(),
  sucursalId: z.string().uuid("Selecciona una sucursal válida.").optional(),
  estado: z.enum([EstadoUsuario.ACTIVO, EstadoUsuario.DESACTIVADO], "Estado inválido.").optional(),
  contrasena: campoContrasena().optional(),
});

export const esquemaCrearInvitacion = z.object({
  email: campoEmail(),
  rol: z.literal(RolUsuario.VENDEDOR),
  sucursalId: z.string().uuid("Selecciona una sucursal válida."),
});

export const esquemaHorario = z.object({
  diaSemana: z.coerce.number().int().min(1).max(7),
  horaApertura: z.string().regex(/^\d{2}:\d{2}$/, "Formato de hora inválido (HH:MM)."),
  horaCierre: z.string().regex(/^\d{2}:\d{2}$/, "Formato de hora inválido (HH:MM)."),
  cerrado: z.boolean().default(false),
});

const ciudad = z.enum(CIUDADES_BOLIVIA, "Selecciona una ciudad de Bolivia de la lista.");

const mapsUrl = z
  .union([
    z.literal(""),
    z.null(),
    z.string().url("Escribe un enlace válido (https://maps.google.com/...)."),
  ])
  .optional();

export const esquemaCrearSucursal = z.object({
  nombre: z
    .string({ error: "Escribe el nombre de la sucursal." })
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(120, "El nombre no puede superar los 120 caracteres."),
  slug: z.string().min(1).max(120).optional(),
  direccion: z
    .string({ error: "Escribe la dirección." })
    .trim()
    .min(5, "La dirección debe tener al menos 5 caracteres.")
    .max(500, "La dirección no puede superar los 500 caracteres."),
  ciudad,
  telefono: campoTelefono(),
  whatsapp: campoTelefonoOpcional(),
  mapsUrl,
  latitud: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitud: z.coerce.number().min(-180).max(180).optional().nullable(),
  horarios: z.array(esquemaHorario).optional(),
});

export const esquemaActualizarSucursal = z
  .object({
    nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres.").max(120).optional(),
    direccion: z
      .string()
      .trim()
      .min(5, "La dirección debe tener al menos 5 caracteres.")
      .max(500)
      .optional(),
    ciudad: ciudad.optional(),
    telefono: campoTelefono().optional(),
    whatsapp: campoTelefonoOpcional(),
    mapsUrl,
    latitud: z.coerce.number().min(-90).max(90).optional().nullable(),
    longitud: z.coerce.number().min(-180).max(180).optional().nullable(),
    activo: z.boolean().optional(),
    forzar: z.boolean().optional(),
    horarios: z.array(esquemaHorario).optional(),
  })
  .superRefine((datos, ctx) => {
    if (datos.latitud !== undefined && datos.longitud === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["longitud"],
        message: "La longitud es necesaria junto a la latitud.",
      });
    }
  });

// En inventario solo se permite editar el stock mínimo.
export const esquemaAjusteInventario = z.object({
  stockMinimo: campoEntero({ mensaje: "El stock mínimo debe ser un número entero." }),
});

export const esquemaCrearCategoria = z.object({
  nombre: z
    .string({ error: "Escribe el nombre de la categoría." })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(80, "El nombre no puede superar los 80 caracteres."),
  descripcion: z.string().trim().max(300).optional().nullable(),
  orden: z.coerce.number().int().min(0).optional(),
});

export const esquemaImagenProducto = z.object({
  cloudinaryPublicId: z.string().min(1, "El identificador de Cloudinary es obligatorio."),
  secureUrl: z.string().url("La URL de la imagen no es válida."),
  ancho: z.coerce.number().int().positive().optional().nullable(),
  alto: z.coerce.number().int().positive().optional().nullable(),
  formato: z.string().max(10).optional().nullable(),
  textoAlternativo: z.string().max(300).optional().nullable(),
  esPrincipal: z.boolean().optional(),
});
