import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { listarActividad } from "@/server/services/auditoria.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarActividad({
    usuarioId: params.get("usuarioId") ?? undefined,
    sucursalId: params.get("sucursalId") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
  });

  return lista(resultado.data, resultado.meta);
});
