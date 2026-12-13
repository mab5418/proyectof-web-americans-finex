import { SucursalesAdmin } from "@/components/admin/sucursales-admin";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarSucursales } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Sucursales",
  ruta: "/admin/sucursales",
  noindex: true,
});

export default async function AdminSucursalesPage() {
  await requerirAdminEnPagina();
  const sucursales = await listarSucursales();
  return <SucursalesAdmin sucursales={sucursales} />;
}
