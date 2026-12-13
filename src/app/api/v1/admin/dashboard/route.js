import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { obtenerDashboard } from "@/server/services/dashboard.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  return ok(await obtenerDashboard());
});
