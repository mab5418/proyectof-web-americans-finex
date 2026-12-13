import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { buscarSesionValida, leerTokenDeRequest } from "@/server/auth/sesiones.js";
import { serializarUsuario } from "@/server/services/usuarios.service.js";
import { EstadoUsuario } from "@/lib/constantes.js";

export const GET = controlador(async (request) => {
  const token = leerTokenDeRequest(request);
  const sesion = token ? await buscarSesionValida(token) : null;

  if (!sesion || sesion.usuario.estado !== EstadoUsuario.ACTIVO) {
    return ok(null);
  }

  return ok(serializarUsuario(sesion.usuario));
});
