import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { listarVentas } from "@/server/services/ventas.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarVentas({
    sucursalId: params.get("sucursalId") ?? undefined,
    vendedorId: params.get("vendedorId") ?? undefined,
    desde: params.get("desde") ?? undefined,
    hasta: params.get("hasta") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
  });

  return lista(resultado.data, resultado.meta);
});
