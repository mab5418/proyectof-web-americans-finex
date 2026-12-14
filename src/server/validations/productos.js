// Validación de productos (administración).

import { z } from "zod";

import { campoEntero, campoMoneda } from "./comunes.js";
import { UNIDADES_PRODUCTO } from "../../lib/constantes.js";

// Unidades exactas permitidas en el producto.
const unidad = z.enum(UNIDADES_PRODUCTO, "Selecciona una unidad válida.");

const nombreProducto = z
  .string({ error: "Escribe el nombre del producto." })
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres.")
  .max(200, "El nombre no puede superar los 200 caracteres.");

const codigoProducto = z
  .string({ error: "Escribe el código del producto." })
  .trim()
  .min(1, "Escribe el código del producto.")
  .max(60, "El código no puede superar los 60 caracteres.");

const procedencia = z
  .string({ error: "Escribe la procedencia del producto." })
  .trim()
  .min(2, "La procedencia debe tener al menos 2 caracteres.")
  .max(120, "La procedencia no puede superar los 120 caracteres.");

export const esquemaCrearProducto = z
  .object({
    categoriaId: z.string().uuid("Selecciona una categoría."),
    nombre: nombreProducto,
    sku: codigoProducto,
    procedencia,
    descripcion: z.string().trim().max(4000).optional().nullable(),
    unidadMedida: unidad,
    precio: campoMoneda({ mensaje: "Solo números en el precio." }),
    stockInicial: campoEntero({ mensaje: "Solo números enteros en la cantidad." }).default(0),
    sucursalEntradaId: z.string().uuid("Selecciona una sucursal válida.").optional().nullable(),
    activo: z.boolean().optional(),
  })
  .superRefine((datos, ctx) => {
    if (datos.stockInicial > 0 && !datos.sucursalEntradaId) {
      ctx.addIssue({
        code: "custom",
        path: ["sucursalEntradaId"],
        message: "Selecciona la sucursal de entrada para registrar la cantidad inicial.",
      });
    }
  });

export const esquemaActualizarProducto = z.object({
  categoriaId: z.string().uuid("Selecciona una categoría.").optional(),
  nombre: nombreProducto.optional(),
  sku: codigoProducto.optional(),
  procedencia: procedencia.optional(),
  descripcion: z.string().trim().max(4000).optional().nullable(),
  unidadMedida: unidad.optional(),
  precio: campoMoneda({ mensaje: "Solo números en el precio." }).optional(),
  activo: z.boolean().optional(),
});
