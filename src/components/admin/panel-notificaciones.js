"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { api } from "@/lib/api-client";
import { formatearFechaHora } from "@/lib/fechas";

// Centro de notificaciones. Cada lectura es independiente por administrador
// (NotificacionLectura usa la PK compuesta notificacionId + usuarioId).
export function PanelNotificaciones({ iniciales = [] }) {
  const router = useRouter();
  const [notificaciones, setNotificaciones] = useState(iniciales);
  const [marcando, setMarcando] = useState(null);
  const [error, setError] = useState(null);

  async function marcarLeida(notificacion) {
    if (notificacion.leida || marcando) return;

    setMarcando(notificacion.id);
    setError(null);

    try {
      await api.crear(`/admin/notificaciones/${notificacion.id}/leer`);
      setNotificaciones((actuales) =>
        actuales.map((n) => (n.id === notificacion.id ? { ...n, leida: true } : n)),
      );
      router.refresh();
    } catch {
      setError("No se pudo marcar la notificación como leída.");
    } finally {
      setMarcando(null);
    }
  }

  if (notificaciones.length === 0) {
    return (
      <EstadoVacio
        titulo="Sin notificaciones"
        descripcion="Aquí aparecerán las alertas de stock y las nuevas reservas."
      />
    );
  }

  return (
    <div>
      {error ? (
        <p role="alert" className="mb-4 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
          {error}
        </p>
      ) : null}

      <ul className="space-y-3">
        {notificaciones.map((notificacion) => (
          <li
            key={notificacion.id}
            className={`rounded-2xl border p-4 ${
              notificacion.leida
                ? "border-acero/10 bg-white"
                : "border-azul/20 bg-azul/[0.03]"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-acero">{notificacion.titulo}</p>
                <p className="mt-1 text-sm text-acero/60">{notificacion.mensaje}</p>
                <p className="mt-1 text-xs text-acero/40">
                  {formatearFechaHora(notificacion.creadaEn)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {notificacion.urlDestino ? (
                  <Boton href={notificacion.urlDestino} tamano="sm" variante="contorno">
                    Ver
                  </Boton>
                ) : null}

                {notificacion.leida ? (
                  <span className="text-xs font-medium text-verde">Leída</span>
                ) : (
                  <Boton
                    tamano="sm"
                    onClick={() => marcarLeida(notificacion)}
                    cargando={marcando === notificacion.id}
                  >
                    Marcar leída
                  </Boton>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
