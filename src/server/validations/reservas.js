// Validación de la creación pública de reservas y de sus transiciones.

import { z } from "zod";
import { EstadoReserva } from "../../lib/constantes.js";

export const esquemaCrearReserva = z.object({
  sucursalId: z.string().uuid("Sucursal inválida."),
  clienteNombre: z.string().min(2, "El nombre del cliente es obligatorio.").max(120),
  clienteTelefono: z.string().min(6, "El teléfono es obligatorio.").max(30),
  notas: z.string().max(1000).optional().nullable(),
  items: z
    .array(
      z.object({
        productoId: z.string().uuid("Producto inválido."),
        cantidad: z.coerce.number().int().positive("La cantidad debe ser mayor que cero."),
      }),
    )
    .min(1, "La reserva debe incluir al menos un artículo."),
});

export const esquemaTransicionReserva = z.object({
  estado: z.enum([EstadoReserva.LISTA_ENTREGA, EstadoReserva.CANCELADA], "Transición inválida."),
  motivoCancelacion: z.string().max(500).optional().nullable(),
});
