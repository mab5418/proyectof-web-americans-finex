// Validación de ventas (mostrador y confirmación de reserva).

import { z } from "zod";
import { MetodoPago } from "../../lib/constantes.js";

const metodosPago = [MetodoPago.EFECTIVO, MetodoPago.QR, MetodoPago.OTRO];

export const esquemaVentaMostrador = z.object({
  sucursalId: z.string().uuid("Sucursal inválida.").optional(),
  clienteNombre: z.string().min(2).max(120).optional().nullable(),
  clienteTelefono: z.string().max(30).optional().nullable(),
  metodoPago: z.enum(metodosPago, "Método de pago inválido."),
  items: z
    .array(
      z.object({
        productoId: z.string().uuid("Producto inválido."),
        cantidad: z.coerce.number().int().positive("La cantidad debe ser mayor que cero."),
      }),
    )
    .min(1, "La venta debe incluir al menos un artículo."),
});

export const esquemaConfirmarReserva = z.object({
  reservaId: z.string().uuid("Reserva inválida."),
  metodoPago: z.enum(metodosPago, "Método de pago inválido."),
});
