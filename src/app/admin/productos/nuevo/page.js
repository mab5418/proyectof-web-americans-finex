import { ProductoForm } from "@/components/admin/producto-form";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarCategoriasActivas } from "@/server/services/categorias.service";
import { listarSucursales } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Nuevo producto",
  ruta: "/admin/productos/nuevo",
  noindex: true,
});

export default async function NuevoProductoPage() {
  await requerirAdminEnPagina();
  const [categorias, sucursales] = await Promise.all([
    listarCategoriasActivas(),
    listarSucursales(),
  ]);

  return (
    <ProductoForm
      categorias={categorias}
      sucursales={sucursales.map((sucursal) => ({
        id: sucursal.id,
        nombre: sucursal.nombre,
        activo: sucursal.activo,
      }))}
    />
  );
}
