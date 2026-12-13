"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Logo } from "./logo";
import { PanelNavegacion } from "./panel-navegacion";

const SELECTOR_ENFOCABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Barra superior y drawer de navegación para móvil y tableta.
// Enfoca el primer elemento al abrir, atrapa el foco con Tab, cierra con
// Escape y devuelve el foco al botón que lo abrió.
export function NavegacionMovil({ categorias = [] }) {
  const [abierto, setAbierto] = useState(false);
  const panelRef = useRef(null);
  const botonRef = useRef(null);
  const abiertoPrevio = useRef(false);

  function cerrar() {
    setAbierto(false);
  }

  useEffect(() => {
    // Devuelve el foco al botón hamburguesa al cerrar (no en el primer render).
    if (abiertoPrevio.current && !abierto) botonRef.current?.focus();
    abiertoPrevio.current = abierto;
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const primerEnfocable = panelRef.current?.querySelector(SELECTOR_ENFOCABLE);
    primerEnfocable?.focus();

    return () => {
      document.body.style.overflow = overflowAnterior;
    };
  }, [abierto]);

  function alPulsarTecla(evento) {
    if (evento.key === "Escape") {
      evento.preventDefault();
      cerrar();
      return;
    }

    if (evento.key !== "Tab" || !panelRef.current) return;

    const enfocables = Array.from(panelRef.current.querySelectorAll(SELECTOR_ENFOCABLE));
    if (enfocables.length === 0) return;

    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];

    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-acero/10 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center" aria-label="AMERICANS FINEX, ir al inicio">
          <Logo variante="completo" className="h-9 w-auto" />
        </Link>

        <button
          ref={botonRef}
          type="button"
          onClick={() => setAbierto(true)}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label="Abrir menú de navegación"
          className="grid size-11 place-items-center rounded-full text-acero transition-colors hover:bg-arena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-6"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </header>

      {abierto ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            onClick={cerrar}
            tabIndex={-1}
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-acero/50 backdrop-blur-sm"
          />

          <div
            ref={panelRef}
            id="menu-movil"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            onKeyDown={alPulsarTecla}
            className="absolute inset-y-0 right-0 flex w-[min(88vw,20rem)] flex-col overflow-y-auto bg-white shadow-2xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-acero/10 px-4">
              <Logo variante="completo" className="h-9 w-auto" />
              <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar menú"
                className="grid size-11 place-items-center rounded-full text-acero transition-colors hover:bg-arena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <PanelNavegacion categorias={categorias} conCurvas={false} onNavegar={cerrar} />
          </div>
        </div>
      ) : null}
    </>
  );
}
