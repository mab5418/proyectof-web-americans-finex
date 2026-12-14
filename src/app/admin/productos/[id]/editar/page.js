import { notFound } from "next/navigation";

import { ProductoForm } from "@/components/admin/producto-form";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { ErrorApi } from "@/server/api/errores";
import { listarCategoriasActivas } from "@/server/services/categorias.service";
import { obtenerProductoPorId } from "@/server/services/productos.service";
import { listarSucursales } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Editar producto",
  ruta: "/admin/productos",
  noindex: true,
});

export default async function EditarProductoPage({ params }) {
  await requerirAdminEnPagina();
  const { id } = await params;

  let producto;
  try {
    producto = await obtenerProductoPorId(id);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) notFound();
    throw error;
  }

  const [categorias, sucursales] = await Promise.all([
    listarCategoriasActivas(),
    listarSucursales(),
  ]);

  return (
    <ProductoForm
      producto={producto}
      categorias={categorias}
      sucursales={sucursales.map((sucursal) => ({
        id: sucursal.id,
        nombre: sucursal.nombre,
        activo: sucursal.activo,
      }))}
    />
  );
}
