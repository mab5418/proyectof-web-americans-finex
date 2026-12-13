import { HistorialAdmin } from "@/components/admin/historial-admin";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarActividad, listarHistorialProductos, listarMovimientos } from "@/server/services/auditoria.service";
import { listarProductos } from "@/server/services/productos.service";
import { listarSucursales } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Historial",
  ruta: "/admin/historial",
  noindex: true,
});

const SECCIONES = ["productos", "inventario", "actividad"];

export default async function AdminHistorialPage({ searchParams }) {
  await requerirAdminEnPagina();
  const parametros = (await searchParams) ?? {};

  const seccion = SECCIONES.includes(parametros.seccion) ? parametros.seccion : "productos";
  const filtros = {
    productoId:
      typeof parametros.productoId === "string" ? parametros.productoId : undefined,
    sucursalId:
      typeof parametros.sucursalId === "string" ? parametros.sucursalId : undefined,
    pagina: Math.max(1, Number(parametros.pagina) || 1),
  };

  const [productos, sucursales] = await Promise.all([
    listarProductos({ soloActivos: false, limite: 100 }),
    listarSucursales(),
  ]);

  let resultado;
  if (seccion === "inventario") {
    resultado = await listarMovimientos({ ...filtros, limite: 15 });
  } else if (seccion === "actividad") {
    resultado = await listarActividad({ ...filtros, limite: 15 });
  } else {
    resultado = await listarHistorialProductos({ ...filtros, limite: 15 });
  }

  return (
    <HistorialAdmin
      seccion={seccion}
      filas={resultado.data}
      meta={resultado.meta}
      filtros={filtros}
      productos={productos.data}
      sucursales={sucursales}
    />
  );
}
