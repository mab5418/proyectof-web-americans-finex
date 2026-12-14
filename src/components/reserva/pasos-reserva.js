"use client";

import { useMemo, useState } from "react";

import { Boton } from "@/components/ui/boton";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { PasoCarrito } from "./paso-carrito";
import { PasoConfirmacion } from "./paso-confirmacion";
import { PasoDatos } from "./paso-datos";
import { useReserva } from "./reserva-provider";

const PASOS = ["Carrito", "Datos", "Confirmación"];

// Asistente de reserva en tres pasos. El estado del carrito vive en
// reserva-provider.js (persistido en localStorage).
export function PasosReserva({ sucursales = [], disponibilidad = {} }) {
  const { items, cargado } = useReserva();
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState({
    clienteNombre: "",
    clienteTelefono: "",
    sucursalId: "",
    notas: "",
  });

  // Sucursal sugerida: la consultada en el producto si cubre toda la reserva,
  // o la primera que tenga stock suficiente. Se calcula sin efectos: si el
  // usuario aún no eligió, se usa como valor efectivo del formulario.
  const sucursalSugerida = useMemo(() => {
    if (items.length === 0) return "";

    const stockEn = (productoId, sucursalId) =>
      (disponibilidad[productoId] ?? []).find((fila) => fila.sucursalId === sucursalId)
        ?.stockDisponible ?? 0;

    const cubrenTodo = sucursales.filter((sucursal) =>
      items.every((item) => stockEn(item.productoId, sucursal.id) >= item.cantidad),
    );

    const preferida = items.find((item) => item.sucursalPreferidaId)?.sucursalPreferidaId;

    const elegida =
      cubrenTodo.find((sucursal) => sucursal.id === preferida) ??
      cubrenTodo[0] ??
      sucursales.find((sucursal) => sucursal.id === preferida) ??
      sucursales.find((sucursal) =>
        items.some((item) => stockEn(item.productoId, sucursal.id) > 0),
      ) ??
      null;

    return elegida?.id ?? "";
  }, [items, disponibilidad, sucursales]);

  const datosEfectivos = datos.sucursalId
    ? datos
    : { ...datos, sucursalId: sucursalSugerida };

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

  const sucursalSeleccionada = sucursales.find(
    (sucursal) => sucursal.id === datosEfectivos.sucursalId,
  );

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
                className={`grid size-7 place-items-center rounded-full transition-all duration-500 ease-out ${
                  actual
                    ? "scale-110 bg-azul text-white shadow-md shadow-azul/25"
                    : completado
                      ? "bg-azul/15 text-azul"
                      : "bg-arena text-acero/50"
                }`}
              >
                {completado ? "✓" : indice + 1}
              </span>
              <span
                className={`transition-colors duration-500 ${
                  actual ? "font-semibold text-acero" : "text-acero/50"
                }`}
              >
                {etiqueta}
              </span>
              {indice < PASOS.length - 1 ? (
                <span
                  className="relative h-0.5 w-6 overflow-hidden rounded-full bg-acero/15 sm:w-10"
                  aria-hidden="true"
                >
                  <span
                    className={`absolute inset-0 origin-left rounded-full bg-azul transition-transform duration-500 ease-out ${
                      indice < paso ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="mt-8 transition-opacity duration-300">
        {paso === 0 ? <PasoCarrito onContinuar={() => setPaso(1)} /> : null}

        {paso === 1 ? (
          <PasoDatos
            sucursales={sucursales}
            disponibilidad={disponibilidad}
            datos={datosEfectivos}
            onCambiar={setDatos}
            onAtras={() => setPaso(0)}
            onContinuar={() => setPaso(2)}
          />
        ) : null}

        {paso === 2 ? (
          <PasoConfirmacion
            datos={datosEfectivos}
            sucursal={sucursalSeleccionada}
            onAtras={() => setPaso(1)}
          />
        ) : null}
      </div>
    </div>
  );
}
