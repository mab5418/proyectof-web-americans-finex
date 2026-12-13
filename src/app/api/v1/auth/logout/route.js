import { controlador } from "@/server/api/errores.js";
import { verificarOrigen } from "@/server/api/seguridad.js";
import { eliminarSesion, leerTokenDeRequest, cabeceraEliminarCookieSesion } from "@/server/auth/sesiones.js";

export const POST = controlador(async (request) => {
  verificarOrigen(request);
  const token = leerTokenDeRequest(request);
  await eliminarSesion(token);

  return new Response(null, {
    status: 204,
    headers: { "Set-Cookie": cabeceraEliminarCookieSesion() },
  });
});
