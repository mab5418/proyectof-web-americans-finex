import { Suspense } from "react";
import { redirect } from "next/navigation";

import { BandejaReservas } from "@/components/vendedor/bandeja-reservas";
import { IndicadorCarga } from "@/components/ui/indicador-carga";
import { metadatosPagina } from "@/lib/seo";
import { requerirVendedorEnPagina } from "@/server/auth/permisos";
import { listarReservasPorSucursal } from "@/server/services/reservas.service";

export const metadata = metadatosPagina({
  titulo: "Reservas",
  ruta: "/vendedor",
  noindex: true,
});

export default function VendedorPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-16">
          <IndicadorCarga etiqueta="Cargando reservas" />
        </div>
      }
    >
      <ReservasConDatos searchParams={searchParams} />
    </Suspense>
  );
}

async function ReservasConDatos({ searchParams }) {
  const usuario = await requerirVendedorEnPagina();
  if (!usuario.sucursalId) redirect("/login");

  const parametros = (await searchParams) ?? {};
  const filtros = {
    q: typeof parametros.q === "string" ? parametros.q.trim() || undefined : undefined,
    estado: typeof parametros.estado === "string" ? parametros.estado : undefined,
    pagina: Math.max(1, Number(parametros.pagina) || 1),
  };

  const resultado = await listarReservasPorSucursal(usuario.sucursalId, {
    ...filtros,
    limite: 10,
  });

  return (
    <BandejaReservas reservas={resultado.data} meta={resultado.meta} filtros={filtros} />
  );
}
