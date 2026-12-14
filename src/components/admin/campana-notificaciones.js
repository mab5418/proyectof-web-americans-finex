"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/api-client";
import { prepararAudioSonido, reproducirSonido } from "@/lib/sonidos";

// Campana de notificaciones del panel administrativo. El contador inicial
// llega del servidor y se actualiza al abrir el panel desde la API.
export function CampanaNotificaciones({ iniciales = [], noLeidasIniciales = 0 }) {
  const [abierto, setAbierto] = useState(false);
  const [notificaciones, setNotificaciones] = useState(iniciales);
  const [noLeidas, setNoLeidas] = useState(noLeidasIniciales);
  const contenedorRef = useRef(null);
  const noLeidasRef = useRef(noLeidasIniciales);

  useEffect(() => {
    if (!abierto) return undefined;

    function alClicFuera(evento) {
      if (!contenedorRef.current?.contains(evento.target)) setAbierto(false);
    }
    function alEscape(evento) {
      if (evento.key === "Escape") setAbierto(false);
    }

    document.addEventListener("pointerdown", alClicFuera);
    document.addEventListener("keydown", alEscape);
    return () => {
      document.removeEventListener("pointerdown", alClicFuera);
      document.removeEventListener("keydown", alEscape);
    };
  }, [abierto]);

  async function actualizar() {
    try {
      const respuesta = await api.obtener("/admin/notificaciones", {
        consulta: { limite: 6 },
      });
      const nuevasNoLeidas = respuesta.data.filter((n) => !n.leida).length;

      // Aviso sonoro suave cuando llegan notificaciones nuevas.
      if (nuevasNoLeidas > noLeidasRef.current) reproducirSonido("alerta");

      noLeidasRef.current = nuevasNoLeidas;
      setNotificaciones(respuesta.data);
      setNoLeidas(nuevasNoLeidas);
    } catch {
      // Se conserva la lista inicial si la API no responde.
    }
  }

  function alternar() {
    const siguiente = !abierto;
    setAbierto(siguiente);
    if (siguiente) {
      prepararAudioSonido();
      actualizar();
    }
  }

  async function marcarLeida(notificacion) {
    if (notificacion.leida) return;

    setNotificaciones((actuales) =>
      actuales.map((n) => (n.id === notificacion.id ? { ...n, leida: true } : n)),
    );
    setNoLeidas((valor) => Math.max(0, valor - 1));
    noLeidasRef.current = Math.max(0, noLeidasRef.current - 1);

    try {
      await api.crear(`/admin/notificaciones/${notificacion.id}/leer`);
    } catch {
      // Si falla, la próxima apertura vuelve a sincronizar desde el servidor.
    }
  }

  return (
    <div ref={contenedorRef} className="relative">
      <button
        type="button"
        onClick={alternar}
        aria-expanded={abierto}
        aria-controls="panel-notificaciones"
        aria-label={`Notificaciones${noLeidas > 0 ? `, ${noLeidas} sin leer` : ""}`}
        className="relative grid size-10 place-items-center rounded-full text-acero transition-colors hover:bg-arena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul lg:text-white lg:hover:bg-white/10 lg:focus-visible:outline-white"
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
          <path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6" />
          <path d="M10.5 20a2 2 0 0 0 3 0" />
        </svg>
        {noLeidas > 0 ? (
          <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-rojo text-[10px] font-semibold text-white">
            {noLeidas > 9 ? "9+" : noLeidas}
          </span>
        ) : null}
      </button>

      {abierto ? (
        <div
          id="panel-notificaciones"
          className="absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-acero/10 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-acero/10 px-4 py-3">
            <p className="text-sm font-semibold text-acero">Notificaciones</p>
            <Link
              href="/admin/notificaciones"
              onClick={() => setAbierto(false)}
              className="text-xs font-medium text-azul hover:underline"
            >
              Ver todas
            </Link>
          </div>

          <ul className="max-h-80 overflow-y-auto">
            {notificaciones.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-acero/50">
                Sin notificaciones.
              </li>
            ) : (
              notificaciones.map((notificacion) => (
                <li
                  key={notificacion.id}
                  className={`border-b border-acero/5 px-4 py-3 last:border-0 ${
                    notificacion.leida ? "" : "bg-azul/[0.03]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p
                        className={`text-sm ${
                          notificacion.leida
                            ? "font-medium text-acero/60"
                            : "font-semibold text-acero"
                        }`}
                      >
                        {notificacion.titulo}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-acero/55">
                        {notificacion.mensaje}
                      </p>
                      {notificacion.urlDestino ? (
                        <Link
                          href={notificacion.urlDestino}
                          onClick={() => {
                            setAbierto(false);
                            marcarLeida(notificacion);
                          }}
                          className="mt-1 inline-block text-xs font-medium text-azul hover:underline"
                        >
                          Ver
                        </Link>
                      ) : null}
                    </div>

                    {!notificacion.leida ? (
                      <button
                        type="button"
                        onClick={() => marcarLeida(notificacion)}
                        aria-label="Marcar como leída"
                        className="mt-1 size-2.5 shrink-0 rounded-full bg-azul transition-colors hover:bg-azul/60"
                      />
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
