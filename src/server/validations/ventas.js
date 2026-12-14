// Validación de ventas (mostrador y confirmación de reserva).

import { z } from "zod";
import { MetodoPago } from "../../lib/constantes.js";
import {
  campoEntero,
  campoNombreOpcional,
  campoTelefonoOpcional,
} from "./comunes.js";

const metodosPago = [MetodoPago.EFECTIVO, MetodoPago.QR, MetodoPago.OTRO];

export const esquemaVentaMostrador = z.object({
  sucursalId: z.string().uuid("Sucursal inválida.").optional(),
  clienteNombre: campoNombreOpcional(),
  clienteTelefono: campoTelefonoOpcional(),
  metodoPago: z.enum(metodosPago, "Selecciona un método de pago válido."),
  items: z
    .array(
      z.object({
        productoId: z.string().uuid("Producto inválido."),
        cantidad: campoEntero({ minimo: 1, mensaje: "La cantidad debe ser un número entero." }),
      }),
    )
    .min(1, "La venta debe incluir al menos un artículo."),
});

export const esquemaConfirmarReserva = z.object({
  reservaId: z.string().uuid("Reserva inválida."),
  metodoPago: z.enum(metodosPago, "Selecciona un método de pago válido."),
});
