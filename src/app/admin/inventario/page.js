import { InventarioAdmin } from "@/components/admin/inventario-admin";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarProductos } from "@/server/services/productos.service";
import { listarSucursales } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Inventario",
  ruta: "/admin/inventario",
  noindex: true,
});

export default async function AdminInventarioPage() {
  await requerirAdminEnPagina();
  const [productos, sucursales] = await Promise.all([
    listarProductos({ soloActivos: false, limite: 100 }),
    listarSucursales(),
  ]);

  return <InventarioAdmin productos={productos.data} sucursales={sucursales} />;
}
