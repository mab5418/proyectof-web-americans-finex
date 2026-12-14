"use client";

import { useSyncExternalStore } from "react";

import estilos from "./selector-tema.module.css";

const EVENTO_TEMA = "af:cambio-tema";

function suscribirTema(actualizar) {
  const sincronizarAlmacenamiento = (evento) => {
    if (evento.key !== "af-tema") return;

    document.documentElement.dataset.theme =
      evento.newValue === "oscuro" ? "oscuro" : "claro";
    actualizar();
  };

  window.addEventListener(EVENTO_TEMA, actualizar);
  window.addEventListener("storage", sincronizarAlmacenamiento);

  return () => {
    window.removeEventListener(EVENTO_TEMA, actualizar);
    window.removeEventListener("storage", sincronizarAlmacenamiento);
  };
}

function obtenerTema() {
  return document.documentElement.dataset.theme === "oscuro" ? "oscuro" : "claro";
}

function aplicarTema(tema, persistir = false) {
  document.documentElement.dataset.theme = tema;

  if (persistir) {
    try {
      localStorage.setItem("af-tema", tema);
    } catch {
      // El tema sigue funcionando aunque el navegador bloquee localStorage.
    }
  }

  window.dispatchEvent(new CustomEvent(EVENTO_TEMA, { detail: tema }));
}

export function SelectorTema({ compactoMovil = false }) {
  const tema = useSyncExternalStore(suscribirTema, obtenerTema, () => "claro");

  function alternarTema() {
    const siguienteTema = tema === "oscuro" ? "claro" : "oscuro";
    aplicarTema(siguienteTema, true);
  }

  const proximoTema = tema === "oscuro" ? "claro" : "oscuro";

  return (
    <button
      type="button"
      className={`${estilos.selector} ${compactoMovil ? estilos.selectorMovil : ""}`}
      onClick={alternarTema}
      aria-label={`Cambiar a modo ${proximoTema}`}
      aria-pressed={tema === "oscuro"}
      title={`Cambiar a modo ${proximoTema}`}
      data-sidebar-theme-toggle
    >
      <span className={estilos.pista} aria-hidden="true">
        <span className={estilos.iconoModo}>
          {tema === "oscuro" ? (
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M20.2 15.1A8.3 8.3 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          )}
        </span>
        <span className={estilos.etiqueta} data-sidebar-label>
          Modo {tema === "oscuro" ? "oscuro" : "claro"}
        </span>
        <span
          className={`${estilos.interruptor} ${
            tema === "oscuro" ? estilos.interruptorOscuro : ""
          }`}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}
