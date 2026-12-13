import { VendedoresAdmin } from "@/components/admin/vendedores-admin";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarSucursales } from "@/server/services/sucursales.service";
import {
  listarInvitaciones,
  listarVendedores,
} from "@/server/services/usuarios.service";

export const metadata = metadatosPagina({
  titulo: "Vendedores",
  ruta: "/admin/vendedores",
  noindex: true,
});

export default async function AdminVendedoresPage() {
  await requerirAdminEnPagina();
  const [vendedores, sucursales, invitaciones] = await Promise.all([
    listarVendedores(),
    listarSucursales(),
    listarInvitaciones(),
  ]);

  const opcionesSucursal = sucursales.map((sucursal) => ({
    id: sucursal.id,
    nombre: sucursal.nombre,
  }));

  return (
    <VendedoresAdmin
      vendedores={vendedores}
      sucursales={opcionesSucursal}
      invitaciones={invitaciones}
    />
  );
}
