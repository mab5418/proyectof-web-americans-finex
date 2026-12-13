import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { vendedorRequerido } from "@/server/auth/permisos.js";
import { esquemaTransicionReserva } from "@/server/validations/reservas.js";
import { transicionarReserva } from "@/server/services/reservas.service.js";

export const PATCH = controlador(async (request, { params }) => {
  verificarOrigen(request);
  const { usuario } = await vendedorRequerido(request);
  const { id } = await params;

  const cuerpo = await leerJson(request);
  const validado = esquemaTransicionReserva.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la transición inválidos.", 400, detallesDeZod(validado));
  }

  const reserva = await transicionarReserva(id, validado.data, usuario);
  return ok(reserva);
});
