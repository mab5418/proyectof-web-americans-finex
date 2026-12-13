import { controlador } from "@/server/api/errores.js";
import { lista } from "@/server/api/respuestas.js";
import { vendedorRequerido } from "@/server/auth/permisos.js";
import { listarProductos } from "@/server/services/productos.service.js";
import { obtenerSucursalPorId } from "@/server/services/sucursales.service.js";

export const GET = controlador(async (request) => {
  const { usuario } = await vendedorRequerido(request);
  const sucursal = await obtenerSucursalPorId(usuario.sucursalId);
  const params = request.nextUrl.searchParams;

  const resultado = await listarProductos({
    sucursal: sucursal.slug,
    q: params.get("q") ?? undefined,
    categoria: params.get("categoria") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 50,
  });

  return lista(resultado.data, resultado.meta);
});
