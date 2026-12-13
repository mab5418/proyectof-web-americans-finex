import { ProductoForm } from "@/components/admin/producto-form";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarCategoriasActivas } from "@/server/services/categorias.service";

export const metadata = metadatosPagina({
  titulo: "Nuevo producto",
  ruta: "/admin/productos/nuevo",
  noindex: true,
});

export default async function NuevoProductoPage() {
  await requerirAdminEnPagina();
  const categorias = await listarCategoriasActivas();
  return <ProductoForm categorias={categorias} />;
}
