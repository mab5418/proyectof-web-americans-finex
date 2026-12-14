"use client";

// Botón para silenciar o activar los efectos de sonido. La preferencia se
// guarda en localStorage y se comparte con el módulo de sonidos.

import { useSyncExternalStore } from "react";

import {
  configurarSilencio,
  leerEstadoSonido,
  leerEstadoSonidoServidor,
  reproducirSonido,
  suscribirEstadoSonido,
} from "@/lib/sonidos";

export function ControlSonido({ className = "" }) {
  const silenciado = useSyncExternalStore(
    suscribirEstadoSonido,
    leerEstadoSonido,
    leerEstadoSonidoServidor,
  );

  function alternar() {
    const nuevo = !silenciado;
    configurarSilencio(nuevo);
    if (!nuevo) reproducirSonido("confirmacion");
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={silenciado}
      aria-label={silenciado ? "Activar sonidos" : "Silenciar sonidos"}
      title={silenciado ? "Activar sonidos" : "Silenciar sonidos"}
      className={`grid size-10 place-items-center rounded-full text-acero transition-colors hover:bg-arena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul lg:text-white lg:hover:bg-white/10 lg:focus-visible:outline-white ${className}`}
    >
      {silenciado ? (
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
          <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
          <path d="m16 9 5 5m0-5-5 5" />
        </svg>
      ) : (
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
          <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      )}
    </button>
  );
}
