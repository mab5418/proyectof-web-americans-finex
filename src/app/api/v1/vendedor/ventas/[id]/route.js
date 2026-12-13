import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { vendedorRequerido } from "@/server/auth/permisos.js";
import { obtenerVentaPorId } from "@/server/services/ventas.service.js";

export const GET = controlador(async (request, { params }) => {
  const { usuario } = await vendedorRequerido(request);
  const { id } = await params;
  return ok(await obtenerVentaPorId(id, usuario));
});
