"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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
  panel: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  notificaciones: (
    <>
      <path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6" />
      <path d="M10.5 20a2 2 0 0 0 3 0" />
    </>
  ),
  inventario: (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </>
  ),
  vendedores: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M16 5.5a3.5 3.5 0 0 1 0 6.5M18 14.5a5.5 5.5 0 0 1 3 4.9" />
    </>
  ),
  ventas: (
    <>
      <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  historial: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  bandeja: (
    <>
      <path d="M4 13h4l1.5 3h5L16 13h4" />
      <path d="M6 4h12l3 9v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l3-9Z" />
    </>
  ),
  mostrador: (
    <>
      <path d="M4 10v10h16V10" />
      <path d="M3 10 5 4h14l2 6" />
      <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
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

function esEnlaceActivo(ruta, href, exacto = false) {
  if (exacto) return ruta === href;
  // Los anclajes dentro de la landing no marcan el estado activo.
  if (href.includes("#")) return false;
  if (href === "/") return ruta === "/";
  return ruta === href || ruta.startsWith(`${href}/`);
}

// Lista de navegación compartida entre el sidebar de escritorio y el drawer
// móvil. `conCurvas` activa los recortes cóncavos solo en escritorio.
export function PanelNavegacion({
  enlaces = NAVEGACION_PRINCIPAL,
  categorias = [],
  conCurvas = true,
  onNavegar,
  etiquetaNavegacion = "Navegación principal",
}) {
  const ruta = usePathname();
  const listaRef = useRef(null);
  const enlacesRef = useRef(new Map());
  const [indicador, setIndicador] = useState(null);
  const enlaceActivoHref = enlaces.find((enlace) =>
    esEnlaceActivo(ruta, enlace.href, enlace.exacto),
  )?.href;

  useEffect(() => {
    if (!conCurvas || !enlaceActivoHref) return undefined;

    const actualizarIndicador = () => {
      const lista = listaRef.current;
      const elemento = enlacesRef.current.get(enlaceActivoHref);
      if (!lista || !elemento) return;

      const cajaLista = lista.getBoundingClientRect();
      const cajaEnlace = elemento.getBoundingClientRect();
      setIndicador({
        y: cajaEnlace.top - cajaLista.top,
        altura: cajaEnlace.height,
      });
    };

    const frameInicial = window.requestAnimationFrame(actualizarIndicador);
    window.addEventListener("resize", actualizarIndicador);

    const observador =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(actualizarIndicador);
    if (listaRef.current) observador?.observe(listaRef.current);

    return () => {
      window.cancelAnimationFrame(frameInicial);
      window.removeEventListener("resize", actualizarIndicador);
      observador?.disconnect();
    };
  }, [conCurvas, enlaceActivoHref]);

  return (
    <nav aria-label={etiquetaNavegacion} className="py-2">
      <ul ref={listaRef} className="relative flex flex-col gap-0.5">
        {conCurvas ? (
          <li
            aria-hidden="true"
            className={`${estilos.indicador} ${
              indicador && enlaceActivoHref
                ? estilos.indicadorVisible
                : estilos.indicadorOculto
            }`}
            style={
              indicador
                ? {
                    "--indicador-y": `${indicador.y}px`,
                    "--indicador-altura": `${indicador.altura}px`,
                  }
                : undefined
            }
          >
            <span className={estilos.indicadorFondo}>
              <CurvasActivas />
            </span>
          </li>
        ) : null}
        {enlaces.map((enlace) => {
          const activo = esEnlaceActivo(ruta, enlace.href, enlace.exacto);

          return (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                onClick={onNavegar}
                title={enlace.etiqueta}
                data-sidebar-tooltip={enlace.etiqueta}
                aria-label={enlace.etiqueta}
                ref={(elemento) => {
                  if (elemento) enlacesRef.current.set(enlace.href, elemento);
                  else enlacesRef.current.delete(enlace.href);
                }}
                aria-current={activo ? "page" : undefined}
                className={[
                  estilos.enlace,
                  activo ? estilos.enlaceActivo : "",
                  conCurvas ? estilos.enlaceConCurva : "",
                  conCurvas ? "" : estilos.enlaceRedondeado,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className={estilos.iconoCirculo}>
                  <Icono nombre={enlace.clave} />
                </span>
                <span data-sidebar-label>{enlace.etiqueta}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {categorias.length > 0 ? (
        <div className="mt-6">
          <p
            className={`px-5 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] ${
              conCurvas ? "text-white/65" : "text-acero/40"
            }`}
            data-sidebar-label
          >
            Categorías
          </p>
          <ul className="flex flex-col gap-0.5">
            {categorias.map((categoria) => (
              <li key={categoria.id ?? categoria.slug}>
                <Link
                  href={`/productos?categoria=${categoria.slug}`}
                  onClick={onNavegar}
                  title={categoria.nombre}
                  aria-label={categoria.nombre}
                  className={[
                    estilos.enlace,
                    estilos.enlaceCategoria,
                    conCurvas ? "" : estilos.enlaceRedondeado,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className={estilos.puntoCategoria} aria-hidden="true" />
                  <span data-sidebar-label>{categoria.nombre}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}
