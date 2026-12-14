"use client";

import Link from "next/link";

import { aTexto } from "@/lib/dinero";
import { useReserva } from "./reserva-provider";

// Acceso flotante a "Mi reserva". Se ubica en la parte superior de la pantalla
// para que esté siempre visible sin quedar pegado al borde inferior.
export function CarritoFlotante() {
  const { cantidadTotal, total, cargado } = useReserva();

  if (!cargado || cantidadTotal === 0) return null;

  return (
    <Link
      href="/reserva"
      aria-label={`Ver mi reserva: ${cantidadTotal} artículos por Bs ${aTexto(total)}`}
      className="fixed right-4 top-20 z-40 flex items-center gap-3 rounded-full bg-azul px-5 py-3 text-sm font-medium text-white shadow-lg shadow-azul/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-azul/90 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul lg:right-6 lg:top-5"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
        aria-hidden="true"
      >
        <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6" />
        <circle cx="10" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
      </svg>
      <span>Mi reserva</span>
      <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{cantidadTotal}</span>
      <span className="hidden sm:inline">Bs {aTexto(total)}</span>
    </Link>
  );
}
