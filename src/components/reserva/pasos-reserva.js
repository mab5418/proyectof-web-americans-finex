"use client";

import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { PasoCarrito } from "./paso-carrito";
import { PasoConfirmacion } from "./paso-confirmacion";
import { PasoDatos } from "./paso-datos";
import { useReserva } from "./reserva-provider";

const PASOS = ["Carrito", "Datos", "Confirmación"];

// Asistente de reserva en tres pasos. El estado del carrito vive en
// reserva-provider.js (persistido en localStorage).
export function PasosReserva({ sucursales = [] }) {
  const { items, cargado } = useReserva();
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState({
    clienteNombre: "",
    clienteTelefono: "",
    sucursalId: "",
    notas: "",
  });

  if (!cargado) {
    return (
      <div className="h-40 animate-pulse rounded-3xl bg-arena/60" aria-label="Cargando reserva" />
    );
  }

  if (items.length === 0) {
    return (
      <EstadoVacio
        titulo="Tu reserva está vacía"
        descripcion="Agrega productos del catálogo para comenzar una reserva."
        accion={
          <Boton href="/productos" tamano="sm">
            Ver productos
          </Boton>
        }
      />
    );
  }

  const sucursalSeleccionada = sucursales.find((sucursal) => sucursal.id === datos.sucursalId);

  return (
    <div>
      <ol
        className="flex flex-wrap items-center gap-2 text-xs font-medium"
        aria-label="Pasos de la reserva"
      >
        {PASOS.map((etiqueta, indice) => {
          const actual = indice === paso;
          const completado = indice < paso;

          return (
            <li
              key={etiqueta}
              aria-current={actual ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span
                className={`grid size-7 place-items-center rounded-full ${
                  actual
                    ? "bg-azul text-white"
                    : completado
                      ? "bg-azul/15 text-azul"
                      : "bg-arena text-acero/50"
                }`}
              >
                {indice + 1}
              </span>
              <span className={actual ? "text-acero" : "text-acero/50"}>{etiqueta}</span>
              {indice < PASOS.length - 1 ? (
                <span className="h-px w-6 bg-acero/15" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="mt-8">
        {paso === 0 ? <PasoCarrito onContinuar={() => setPaso(1)} /> : null}

        {paso === 1 ? (
          <PasoDatos
            sucursales={sucursales}
            datos={datos}
            onCambiar={setDatos}
            onAtras={() => setPaso(0)}
            onContinuar={() => setPaso(2)}
          />
        ) : null}

        {paso === 2 ? (
          <PasoConfirmacion
            datos={datos}
            sucursal={sucursalSeleccionada}
            onAtras={() => setPaso(1)}
          />
        ) : null}
      </div>
    </div>
  );
}
