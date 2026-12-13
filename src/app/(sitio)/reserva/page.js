import { Suspense } from "react";

import { PasosReserva } from "@/components/reserva/pasos-reserva";
import { metadatosPagina } from "@/lib/seo";
import { listarSucursalesActivas } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({ titulo: "Mi reserva", ruta: "/reserva", noindex: true });

export default function ReservaPage() {
  return (
    <section className="contenedor py-10 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-acero sm:text-4xl">Mi reserva</h1>

      <div className="mt-8">
        <Suspense
          fallback={
            <div
              className="h-40 animate-pulse rounded-3xl bg-arena/60"
              aria-label="Cargando reserva"
            />
          }
        >
          <ReservaConDatos />
        </Suspense>
      </div>
    </section>
  );
}

async function ReservaConDatos() {
  const sucursales = await listarSucursalesActivas();
  return <PasosReserva sucursales={sucursales} />;
}
