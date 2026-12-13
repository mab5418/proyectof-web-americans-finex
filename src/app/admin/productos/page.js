import { ProductosAdmin } from "@/components/admin/productos-admin";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarProductos } from "@/server/services/productos.service";

export const metadata = metadatosPagina({
  titulo: "Productos",
  ruta: "/admin/productos",
  noindex: true,
});

export default async function AdminProductosPage() {
  await requerirAdminEnPagina();
  const resultado = await listarProductos({ soloActivos: false, limite: 100 });
  return <ProductosAdmin productos={resultado.data} />;
}
