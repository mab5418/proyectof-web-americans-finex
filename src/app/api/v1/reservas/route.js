import { controlador, ErrorApi } from "@/server/api/errores.js";
import { creado } from "@/server/api/respuestas.js";
import { leerJson, detallesDeZod } from "@/server/api/seguridad.js";
import { esquemaCrearReserva } from "@/server/validations/reservas.js";
import { crearReserva } from "@/server/services/reservas.service.js";

export const POST = controlador(async (request) => {
  const cuerpo = await leerJson(request);

  const validado = esquemaCrearReserva.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la reserva inválidos.", 400, detallesDeZod(validado));
  }

  const reserva = await crearReserva(validado.data);
  return creado(reserva);
});
