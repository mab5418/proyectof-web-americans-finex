import { controlador } from "@/server/api/errores.js";
import { verificarOrigen } from "@/server/api/seguridad.js";
import { eliminarSesion, leerTokenDeRequest, cabeceraEliminarCookieSesion } from "@/server/auth/sesiones.js";

export const POST = controlador(async (request) => {
  verificarOrigen(request);
  const token = leerTokenDeRequest(request);

  try {
    await eliminarSesion(token);
  } catch (error) {
    // La cookie debe eliminarse aunque la base de datos no responda: el
    // navegador no puede conservar una sesión que el usuario decidió cerrar.
    console.error("[AUTH] No se pudo eliminar la sesión:", error);
  }

  return new Response(null, {
    status: 204,
    headers: {
      "Set-Cookie": cabeceraEliminarCookieSesion(),
      "Cache-Control": "no-store",
    },
  });
});
