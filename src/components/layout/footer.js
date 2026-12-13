import Link from "next/link";

import { NEGOCIO, NAVEGACION_PRINCIPAL } from "@/data/contenido-oficial";
import { resumirHorarios } from "@/lib/fechas";
import { Logo } from "./logo";

// Footer del sitio público. Las sucursales (con horarios) llegan desde la
// base de datos; los textos institucionales, desde contenido-oficial.js.

function IconoWhatsApp({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8 8 0 0 1-8 8H4l2.3-3.1A8 8 0 1 1 21 11.5Z" />
      <path d="M9 8.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4.2 4.2 0 0 1-1.8-1.8l.8-1-1-2L9 8.5Z" />
    </svg>
  );
}

// Footer del sitio público. Las sucursales (con horarios) llegan desde la
// base de datos; los textos institucionales, desde contenido-oficial.js.
export function Footer({ sucursales = [], categorias = [] }) {
  return (
    <footer id="contacto" className="mt-auto bg-acero text-white">
      <div className="contenedor grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo tono="claro" titulo="AMERICANS FINEX" className="h-11 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            Herramientas y materiales de construcción al por mayor y menor, con atención en El Alto
            y Sucre, Bolivia.
          </p>
          <a
            href={NEGOCIO.whatsappEnlace}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-verde px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-verde/90"
          >
            <IconoWhatsApp className="size-4" />
            WhatsApp {NEGOCIO.telefono}
          </a>
        </div>

        <nav aria-label="Enlaces del pie de página">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-arena/70">
            Navegación
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            {NAVEGACION_PRINCIPAL.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="text-white/70 transition-colors hover:text-white"
                >
                  {enlace.etiqueta}
                </Link>
              </li>
            ))}
          </ul>

          {categorias.length > 0 ? (
            <>
              <h2 className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-arena/70">
                Categorías
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {categorias.map((categoria) => (
                  <li key={categoria.id ?? categoria.slug}>
                    <Link
                      href={`/productos?categoria=${categoria.slug}`}
                      className="text-white/70 transition-colors hover:text-white"
                    >
                      {categoria.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </nav>

        <div className="lg:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-arena/70">
            Sucursales
          </h2>

          {sucursales.length > 0 ? (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {sucursales.map((sucursal) => (
                <li
                  key={sucursal.id ?? sucursal.slug}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="font-semibold">{sucursal.nombre}</p>

                  {sucursal.mapsUrl ? (
                    <a
                      href={sucursal.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block text-sm leading-relaxed text-white/65 transition-colors hover:text-white"
                    >
                      {sucursal.direccion}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm leading-relaxed text-white/65">
                      {sucursal.direccion}
                    </p>
                  )}

                  <ul className="mt-3 space-y-0.5 text-xs text-white/55">
                    {resumirHorarios(sucursal.horarios).map((linea) => (
                      <li key={linea}>{linea}</li>
                    ))}
                  </ul>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium">
                    <a
                      href={`tel:${sucursal.telefono}`}
                      className="text-arena transition-colors hover:text-white"
                    >
                      {sucursal.telefono}
                    </a>
                    <a
                      href={`https://wa.me/${sucursal.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-verde transition-colors hover:text-white"
                    >
                      WhatsApp
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-white/65">
              Escríbenos por WhatsApp al {NEGOCIO.telefono} para conocer nuestras sucursales y
              horarios.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="contenedor flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© AMERICANS FINEX. Todos los derechos reservados.</p>
          <p>El Alto · Sucre · Bolivia</p>
        </div>
      </div>
    </footer>
  );
}
