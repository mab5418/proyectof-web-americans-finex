// Validación de productos (administración).

import { z } from "zod";

// Valor monetario: número o texto. La validación de formato (hasta 2 decimales
// y no negativo) se hace en los refine, para poder reutilizar los campos.
const moneda = z.union([z.number(), z.string()]);

function esMonedaValida(valor) {
  return /^\d+(\.\d{1,2})?$/.test(String(valor));
}

function validarMoneda(datos, ctx) {
  const campos = ["precioMenor", "precioMayor"];
  for (const campo of campos) {
    if (datos[campo] !== undefined && !esMonedaValida(datos[campo])) {
      ctx.addIssue({
        code: "custom",
        path: [campo],
        message: "El precio debe ser no negativo y tener como máximo 2 decimales.",
      });
    }
  }

  if (
    datos.precioMenor !== undefined &&
    datos.precioMayor !== undefined &&
    esMonedaValida(datos.precioMenor) &&
    esMonedaValida(datos.precioMayor) &&
    Number(datos.precioMayor) > Number(datos.precioMenor)
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["precioMayor"],
      message: "El precio mayor no puede superar al precio menor.",
    });
  }
}

export const esquemaCrearProducto = z
  .object({
    categoriaId: z.string().uuid("Categoría inválida."),
    nombre: z.string().min(2, "El nombre es obligatorio.").max(200),
    sku: z.string().max(60).optional().nullable(),
    descripcion: z.string().max(4000).optional().nullable(),
    unidadMedida: z.string().max(30).optional(),
    precioMenor: moneda,
    precioMayor: moneda,
    cantidadMinimaMayor: z.coerce.number().int().positive().default(1),
    activo: z.boolean().optional(),
  })
  .superRefine(validarMoneda);

export const esquemaActualizarProducto = z
  .object({
    categoriaId: z.string().uuid("Categoría inválida.").optional(),
    nombre: z.string().min(2, "El nombre es obligatorio.").max(200).optional(),
    sku: z.string().max(60).optional().nullable(),
    descripcion: z.string().max(4000).optional().nullable(),
    unidadMedida: z.string().max(30).optional(),
    precioMenor: moneda.optional(),
    precioMayor: moneda.optional(),
    cantidadMinimaMayor: z.coerce.number().int().positive().optional(),
    activo: z.boolean().optional(),
  })
  .superRefine(validarMoneda);
