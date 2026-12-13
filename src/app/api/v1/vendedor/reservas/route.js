import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { vendedorRequerido } from "@/server/auth/permisos.js";
import { listarReservasPorSucursal } from "@/server/services/reservas.service.js";

export const GET = controlador(async (request) => {
  const { usuario } = await vendedorRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarReservasPorSucursal(usuario.sucursalId, {
    estado: params.get("estado") ?? undefined,
    q: params.get("q") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
  });

  return lista(resultado.data, resultado.meta);
});
