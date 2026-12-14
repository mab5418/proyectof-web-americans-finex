"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { api, esErrorApi } from "@/lib/api-client";

// Cierre de sesión desde los paneles: elimina la sesión en el servidor y
// navega al inicio del sitio, donde vive el acceso de inicio de sesión.
export function BotonSalir({ className = "" }) {
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);
  const [error, setError] = useState(null);

  async function salir() {
    if (saliendo) return;
    setSaliendo(true);
    setError(null);

    try {
      await api.crear("/auth/logout");
    } catch (err) {
      // 401 significa que la sesión ya no existe en el servidor: el cierre
      // local debe completarse igualmente.
      if (!(esErrorApi(err) && err.estado === 401)) {
        setError("No se pudo cerrar la sesión.");
        setSaliendo(false);
        return;
      }
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={salir}
        disabled={saliendo}
        data-sidebar-signout
        aria-label={saliendo ? "Saliendo" : "Cerrar sesión"}
        title={saliendo ? "Saliendo" : "Cerrar sesión"}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-acero/15 px-4 text-sm font-medium text-acero transition-colors hover:border-rojo/40 hover:bg-rojo/5 hover:text-rojo disabled:opacity-50"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 8l-4 4 4 4M6 12h11" />
        </svg>
        <span data-sidebar-label>{saliendo ? "Saliendo…" : "Cerrar sesión"}</span>
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-center text-xs font-medium text-rojo">
          {error}
        </p>
      ) : null}
    </div>
  );
}
