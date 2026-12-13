import { VentasAdmin } from "@/components/admin/ventas-admin";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarSucursales } from "@/server/services/sucursales.service";
import { listarVentas } from "@/server/services/ventas.service";

export const metadata = metadatosPagina({
  titulo: "Ventas",
  ruta: "/admin/ventas",
  noindex: true,
});

export default async function AdminVentasPage({ searchParams }) {
  await requerirAdminEnPagina();
  const parametros = (await searchParams) ?? {};

  const filtros = {
    sucursalId:
      typeof parametros.sucursalId === "string" ? parametros.sucursalId : undefined,
    desde: typeof parametros.desde === "string" ? parametros.desde : undefined,
    hasta: typeof parametros.hasta === "string" ? parametros.hasta : undefined,
    pagina: Math.max(1, Number(parametros.pagina) || 1),
  };

  const [resultado, sucursales] = await Promise.all([
    listarVentas({ ...filtros, limite: 20 }),
    listarSucursales(),
  ]);

  return (
    <VentasAdmin
      ventas={resultado.data}
      meta={resultado.meta}
      sucursales={sucursales}
      filtros={filtros}
    />
  );
}
