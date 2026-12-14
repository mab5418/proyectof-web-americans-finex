import { Suspense } from "react";

import { Boton } from "@/components/ui/boton";
import { ControlSonido } from "@/components/ui/control-sonido";
import { PasosReserva } from "@/components/reserva/pasos-reserva";
import { metadatosPagina } from "@/lib/seo";
import { listarDisponibilidad } from "@/server/services/inventario.service";
import { listarSucursalesActivas } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({ titulo: "Mi reserva", ruta: "/reserva", noindex: true });

export default function ReservaPage() {
  return (
    <section className="contenedor py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-acero sm:text-4xl">
          Mi reserva
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <ControlSonido />
          <Boton href="/rastreo" variante="contorno" tamano="sm">
            Consultar una reserva
          </Boton>
          <Boton href="/productos" variante="contorno" tamano="sm">
            Seguir comprando
          </Boton>
        </div>
      </div>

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
  const [sucursales, disponibilidad] = await Promise.all([
    listarSucursalesActivas(),
    listarDisponibilidad(),
  ]);

  return <PasosReserva sucursales={sucursales} disponibilidad={disponibilidad} />;
}
