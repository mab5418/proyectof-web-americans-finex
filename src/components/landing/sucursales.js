import dynamic from "next/dynamic";

import { NEGOCIO } from "@/data/contenido-oficial";
import { resumirHorarios } from "@/lib/fechas";

// El mapa se carga como módulo diferido con un fallback estable (misma altura
// que el iframe) para evitar saltos de diseño.
const MapaSucursal = dynamic(
  () => import("./mapa-sucursal").then((modulo) => modulo.MapaSucursal),
  {
    loading: () => (
      <div className="h-full w-full animate-pulse bg-arena/70" aria-hidden="true" />
    ),
  },
);

// Reutiliza la dirección limpia ya codificada en mapsUrl (construida en el seed
// a partir de la dirección oficial) para no enviar texto extra a Google Maps.
function consultaMapa(sucursal) {
  if (!sucursal.mapsUrl) return sucursal.direccion;

  try {
    return new URL(sucursal.mapsUrl).searchParams.get("query") ?? sucursal.direccion;
  } catch {
    return sucursal.direccion;
  }
}

export function Sucursales({ sucursales = [] }) {
  return (
    <section id="sucursales" className="contenedor py-16" aria-labelledby="sucursales-titulo">
      <h2
        id="sucursales-titulo"
        className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
      >
        Sucursales
      </h2>

      {sucursales.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-8 text-center text-sm text-acero/60">
          Estamos actualizando nuestras sucursales. Escríbenos por WhatsApp al {NEGOCIO.telefono}.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {sucursales.map((sucursal) => (
            <article
              key={sucursal.id ?? sucursal.slug}
              className="flex flex-col overflow-hidden rounded-3xl border border-acero/10 bg-white shadow-sm"
            >
              <div className="flex flex-1 flex-col gap-4 p-6">
                <h3 className="text-lg font-semibold text-acero">{sucursal.nombre}</h3>

                {sucursal.mapsUrl ? (
                  <a
                    href={sucursal.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm leading-relaxed text-acero/65 transition-colors hover:text-azul"
                  >
                    {sucursal.direccion}
                  </a>
                ) : (
                  <p className="text-sm leading-relaxed text-acero/65">{sucursal.direccion}</p>
                )}

                <ul className="space-y-1 text-sm text-acero/65">
                  {resumirHorarios(sucursal.horarios).map((linea) => (
                    <li key={linea}>{linea}</li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-wrap gap-3 pt-2 text-sm font-medium">
                  <a
                    href={`tel:${sucursal.telefono}`}
                    className="rounded-full bg-arena px-4 py-1.5 text-acero transition-colors hover:bg-arena/70"
                  >
                    {sucursal.telefono}
                  </a>
                  <a
                    href={`https://wa.me/${sucursal.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-verde/10 px-4 py-1.5 text-verde transition-colors hover:bg-verde/15"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="h-48 w-full">
                <MapaSucursal nombre={sucursal.nombre} consulta={consultaMapa(sucursal)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
