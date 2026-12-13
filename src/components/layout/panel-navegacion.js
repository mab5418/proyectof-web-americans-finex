"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAVEGACION_PRINCIPAL } from "@/data/contenido-oficial";
import { CurvasActivas } from "./sidebar-curve";
import estilos from "./sidebar.module.css";

// Iconos de línea del sistema de navegación.
const TRAZOS = {
  inicio: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  productos: (
    <>
      <path d="m21 8-9-5-9 5v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </>
  ),
  reserva: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.5V3h6v1.5" />
      <path d="m9 13 2 2 4-4" />
    </>
  ),
  sucursales: (
    <>
      <path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  contacto: (
    <>
      <path d="M21 11.5a8 8 0 0 1-8 8H4l2.3-3.1A8 8 0 1 1 21 11.5Z" />
      <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
    </>
  ),
};

function Icono({ nombre }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px]"
      aria-hidden="true"
    >
      {TRAZOS[nombre] ?? TRAZOS.inicio}
    </svg>
  );
}

function esEnlaceActivo(ruta, href) {
  // Los anclajes dentro de la landing no marcan el estado activo.
  if (href.includes("#")) return false;
  if (href === "/") return ruta === "/";
  return ruta === href || ruta.startsWith(`${href}/`);
}

// Lista de navegación compartida entre el sidebar de escritorio y el drawer
// móvil. `conCurvas` activa los recortes cóncavos solo en escritorio.
export function PanelNavegacion({ categorias = [], conCurvas = true, onNavegar }) {
  const ruta = usePathname();

  return (
    <nav aria-label="Navegación principal" className="py-2">
      <ul className="flex flex-col gap-0.5">
        {NAVEGACION_PRINCIPAL.map((enlace) => {
          const activo = esEnlaceActivo(ruta, enlace.href);

          return (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                onClick={onNavegar}
                aria-current={activo ? "page" : undefined}
                className={[
                  estilos.enlace,
                  activo ? estilos.enlaceActivo : "",
                  conCurvas ? "" : estilos.enlaceRedondeado,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {activo && conCurvas ? <CurvasActivas /> : null}
                <span className={estilos.iconoCirculo}>
                  <Icono nombre={enlace.clave} />
                </span>
                <span>{enlace.etiqueta}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {categorias.length > 0 ? (
        <div className="mt-6">
          <p className="px-5 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-acero/40">
            Categorías
          </p>
          <ul className="flex flex-col gap-0.5">
            {categorias.map((categoria) => (
              <li key={categoria.id ?? categoria.slug}>
                <Link
                  href={`/productos?categoria=${categoria.slug}`}
                  onClick={onNavegar}
                  className={[
                    estilos.enlace,
                    estilos.enlaceCategoria,
                    conCurvas ? "" : estilos.enlaceRedondeado,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className={estilos.puntoCategoria} aria-hidden="true" />
                  <span>{categoria.nombre}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}
