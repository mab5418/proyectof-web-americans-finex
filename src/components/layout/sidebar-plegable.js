"use client";

import { useEffect, useState } from "react";

import estilos from "./sidebar-plegable.module.css";

export function SidebarPlegable({ children, className = "" }) {
  const [compacto, setCompacto] = useState(false);

  useEffect(() => {
    const sincronizarPreferencia = (evento) => {
      if (evento instanceof StorageEvent && evento.key !== "af-sidebar-mode") return;

      const modo =
        evento instanceof StorageEvent
          ? evento.newValue
          : document.documentElement.dataset.sidebarMode;
      const siguienteCompacto = modo === "compact";
      setCompacto(siguienteCompacto);
      document.documentElement.dataset.sidebarMode = siguienteCompacto
        ? "compact"
        : "expanded";
    };

    sincronizarPreferencia();
    window.addEventListener("storage", sincronizarPreferencia);

    return () => window.removeEventListener("storage", sincronizarPreferencia);
  }, []);

  function alternarModo() {
    const siguienteCompacto = !compacto;
    const modo = siguienteCompacto ? "compact" : "expanded";

    document.documentElement.dataset.sidebarMode = modo;
    setCompacto(siguienteCompacto);

    try {
      localStorage.setItem("af-sidebar-mode", modo);
    } catch {
      // El plegado sigue funcionando durante esta visita sin almacenamiento.
    }
  }

  return (
    <aside
      aria-label="Menú lateral"
      className={`${estilos.sidebar} ${className}`}
      data-plegado={compacto}
      data-sidebar-collapsed={compacto}
    >
      <div
        id="contenido-sidebar"
        className={estilos.contenido}
        aria-hidden={false}
      >
        {children}
      </div>

      <button
        type="button"
        className={`${estilos.control} ${compacto ? estilos.controlPlegado : ""}`}
        onClick={alternarModo}
        aria-expanded={!compacto}
        aria-controls="contenido-sidebar"
        aria-label={compacto ? "Expandir menú lateral" : "Guardar menú lateral"}
        title={compacto ? "Expandir menú" : "Guardar menú"}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={estilos.iconoControl}
        >
          <path d="m14 18-6-6 6-6" />
        </svg>
      </button>
    </aside>
  );
}
