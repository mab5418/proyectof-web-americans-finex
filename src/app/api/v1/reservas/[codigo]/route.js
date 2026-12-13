import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { obtenerReservaPorCodigo } from "@/server/services/reservas.service.js";

export const GET = controlador(async (_request, { params }) => {
  const { codigo } = await params;
  return ok(await obtenerReservaPorCodigo(codigo));
});
