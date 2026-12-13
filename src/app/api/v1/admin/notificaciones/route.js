import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { listarNotificaciones } from "@/server/services/notificaciones.service.js";

export const GET = controlador(async (request) => {
  const { usuario } = await adminRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarNotificaciones({
    usuarioId: usuario.id,
    sucursalId: params.get("sucursalId") ?? undefined,
    soloActivas: params.get("soloActivas") === "true",
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
  });

  return lista(resultado.data, resultado.meta);
});
