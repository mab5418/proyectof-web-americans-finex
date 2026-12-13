import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { listarProductos } from "@/server/services/productos.service.js";

export const GET = controlador(async (request) => {
  const params = request.nextUrl.searchParams;

  const resultado = await listarProductos({
    q: params.get("q") ?? undefined,
    categoria: params.get("categoria") ?? undefined,
    sucursal: params.get("sucursal") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 12,
  });

  return lista(resultado.data, resultado.meta);
});
