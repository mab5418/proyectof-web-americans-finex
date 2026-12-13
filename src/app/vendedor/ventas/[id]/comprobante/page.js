import { Suspense } from "react";
import { notFound } from "next/navigation";

import { Boton } from "@/components/ui/boton";
import { IndicadorCarga } from "@/components/ui/indicador-carga";
import { Comprobante } from "@/components/vendedor/comprobante";
import {
  BotonImprimir,
  ComprobanteWhatsapp,
} from "@/components/vendedor/comprobante-whatsapp";
import { ExitoSvg } from "@/components/vendedor/exito-svg";
import { metadatosPagina } from "@/lib/seo";
import { requerirVendedorEnPagina } from "@/server/auth/permisos";
import { ErrorApi } from "@/server/api/errores";
import { obtenerVentaPorId } from "@/server/services/ventas.service";

export const metadata = metadatosPagina({
  titulo: "Comprobante",
  ruta: "/vendedor",
  noindex: true,
});

export default function ComprobantePage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-16">
          <IndicadorCarga etiqueta="Cargando comprobante" />
        </div>
      }
    >
      <ComprobanteConDatos params={params} />
    </Suspense>
  );
}

async function ComprobanteConDatos({ params }) {
  const usuario = await requerirVendedorEnPagina();

  const { id } = await params;

  let venta;
  try {
    venta = await obtenerVentaPorId(id, usuario);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) notFound();
    throw error;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-imprimir mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ExitoSvg />
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-acero">
              Venta registrada
            </h1>
            <p className="text-sm text-acero/55">Comprobante {venta.codigo}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <BotonImprimir />
          <ComprobanteWhatsapp venta={venta} />
          <Boton href="/vendedor" variante="contorno">
            Volver
          </Boton>
        </div>
      </div>

      <Comprobante venta={venta} />
    </div>
  );
}
