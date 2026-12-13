import { controlador } from "@/server/api/errores.js";
import { sinContenido } from "@/server/api/respuestas.js";
import { verificarOrigen } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { marcarLeida } from "@/server/services/notificaciones.service.js";

export const POST = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { id } = await params;

  await marcarLeida(id, usuario.id);
  return sinContenido();
});
