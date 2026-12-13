// Validación de recursos administrativos (vendedores, sucursales e inventario).

import { z } from "zod";
import { RolUsuario, EstadoUsuario } from "../../lib/constantes.js";

export const esquemaCrearVendedor = z.object({
  nombre: z.string().min(2).max(120),
  email: z.email("Correo inválido."),
  telefono: z.string().max(30).optional().nullable(),
  sucursalId: z.string().uuid("Sucursal inválida."),
  contrasena: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(200).optional(),
});

export const esquemaActualizarVendedor = z.object({
  nombre: z.string().min(2).max(120).optional(),
  telefono: z.string().max(30).optional().nullable(),
  sucursalId: z.string().uuid().optional(),
  estado: z.enum([EstadoUsuario.ACTIVO, EstadoUsuario.DESACTIVADO]).optional(),
  contrasena: z.string().min(8).max(200).optional(),
});

export const esquemaCrearInvitacion = z.object({
  email: z.email("Correo inválido."),
  rol: z.literal(RolUsuario.VENDEDOR),
  sucursalId: z.string().uuid("Sucursal inválida."),
});

export const esquemaHorario = z.object({
  diaSemana: z.coerce.number().int().min(1).max(7),
  horaApertura: z.string().regex(/^\d{2}:\d{2}$/, "Formato de hora inválido (HH:MM)."),
  horaCierre: z.string().regex(/^\d{2}:\d{2}$/, "Formato de hora inválido (HH:MM)."),
  cerrado: z.boolean().default(false),
});

export const esquemaCrearSucursal = z.object({
  nombre: z.string().min(2).max(120),
  slug: z.string().min(1).max(120).optional(),
  direccion: z.string().min(2).max(500),
  ciudad: z.string().min(2).max(120),
  telefono: z.string().min(1).max(30),
  whatsapp: z.string().max(30).optional(),
  mapsUrl: z.string().url().optional().nullable(),
  latitud: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitud: z.coerce.number().min(-180).max(180).optional().nullable(),
  horarios: z.array(esquemaHorario).optional(),
});

export const esquemaActualizarSucursal = z
  .object({
    nombre: z.string().min(2).max(120).optional(),
    direccion: z.string().min(2).max(500).optional(),
    ciudad: z.string().min(2).max(120).optional(),
    telefono: z.string().min(1).max(30).optional(),
    whatsapp: z.string().max(30).optional(),
    mapsUrl: z.string().url().optional().nullable(),
    latitud: z.coerce.number().min(-90).max(90).optional().nullable(),
    longitud: z.coerce.number().min(-180).max(180).optional().nullable(),
    activo: z.boolean().optional(),
    horarios: z.array(esquemaHorario).optional(),
  })
  .superRefine((datos, ctx) => {
    if (
      datos.latitud !== undefined &&
      datos.longitud === undefined
    ) {
      ctx.addIssue({ code: "custom", path: ["longitud"], message: "La longitud es necesaria junto a la latitud." });
    }
  });

export const esquemaAjusteInventario = z.object({
  stockActual: z.coerce.number().int().nonnegative("El stock no puede ser negativo."),
  stockMinimo: z.coerce.number().int().nonnegative().optional(),
  motivo: z.string().max(500).optional().nullable(),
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
