// Validación de la creación pública de reservas y de sus transiciones.

import { z } from "zod";
import { EstadoReserva } from "../../lib/constantes.js";
import {
  campoEntero,
  campoNombre,
  campoNotas,
  campoTelefono,
} from "./comunes.js";

export const esquemaCrearReserva = z.object({
  sucursalId: z.string().uuid("Selecciona una sucursal válida."),
  clienteNombre: campoNombre(),
  clienteTelefono: campoTelefono(),
  notas: campoNotas(),
  items: z
    .array(
      z.object({
        productoId: z.string().uuid("Producto inválido."),
        cantidad: campoEntero({ minimo: 1, mensaje: "La cantidad debe ser un número entero." }),
      }),
    )
    .min(1, "La reserva debe incluir al menos un artículo."),
});

export const esquemaTransicionReserva = z.object({
  estado: z.enum([EstadoReserva.LISTA_ENTREGA, EstadoReserva.CANCELADA], "Transición inválida."),
  motivoCancelacion: z.string().max(500).optional().nullable(),
});
