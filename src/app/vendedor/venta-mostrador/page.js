import { Suspense } from "react";
import { redirect } from "next/navigation";

import { IndicadorCarga } from "@/components/ui/indicador-carga";
import { VentaMostrador } from "@/components/vendedor/venta-mostrador";
import { metadatosPagina } from "@/lib/seo";
import { requerirVendedorEnPagina } from "@/server/auth/permisos";
import { listarProductos } from "@/server/services/productos.service";
import { obtenerSucursalPorId } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Venta de mostrador",
  ruta: "/vendedor/venta-mostrador",
  noindex: true,
});

export default function VentaMostradorPage() {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-16">
          <IndicadorCarga etiqueta="Cargando productos" />
        </div>
      }
    >
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const usuario = await requerirVendedorEnPagina();
  if (!usuario.sucursalId) redirect("/login");

  const sucursal = await obtenerSucursalPorId(usuario.sucursalId);
  const resultado = await listarProductos({ sucursal: sucursal.slug, limite: 100 });

  return <VentaMostrador productos={resultado.data} sucursal={sucursal} />;
}
