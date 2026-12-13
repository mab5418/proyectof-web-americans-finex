import { Suspense } from "react";
import { notFound } from "next/navigation";

import { EstadoReserva } from "@/components/rastreo/estado-reserva";
import { metadatosPagina } from "@/lib/seo";
import { enlaceWhatsApp, mensajeReserva } from "@/lib/whatsapp";
import { ErrorApi } from "@/server/api/errores";
import { obtenerReservaPorCodigo } from "@/server/services/reservas.service";

export async function generateMetadata({ params }) {
  const { codigo } = await params;
  return metadatosPagina({
    titulo: `Reserva ${String(codigo).toUpperCase()}`,
    ruta: `/rastreo/${codigo}`,
    noindex: true,
  });
}

export default function RastreoPage({ params }) {
  return (
    <section className="contenedor py-10 sm:py-14">
      <Suspense
        fallback={
          <div
            className="h-64 animate-pulse rounded-3xl bg-arena/60"
            aria-label="Consultando reserva"
          />
        }
      >
        <RastreoConDatos params={params} />
      </Suspense>
    </section>
  );
}

async function RastreoConDatos({ params }) {
  const { codigo } = await params;
  const codigoNormalizado = String(codigo).trim().toUpperCase();

  let reserva;
  try {
    reserva = await obtenerReservaPorCodigo(codigoNormalizado);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) notFound();
    throw error;
  }

  const enlace = enlaceWhatsApp(mensajeReserva(reserva));
  return <EstadoReserva reserva={reserva} enlaceWhatsApp={enlace} />;
}
