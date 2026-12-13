import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { listarMovimientos } from "@/server/services/auditoria.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarMovimientos({
    productoId: params.get("productoId") ?? undefined,
    sucursalId: params.get("sucursalId") ?? undefined,
    tipo: params.get("tipo") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
  });

  return lista(resultado.data, resultado.meta);
});
