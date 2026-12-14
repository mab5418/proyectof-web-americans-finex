"use client";

// Carrito de la reserva: Context + Reducer con persistencia versionada en
// localStorage. Guarda solo los datos necesarios para visualizar la reserva;
// el servidor siempre recalcula precios, totales y stock al confirmar.

import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

import { multiplicar, sumar } from "@/lib/dinero";
import { precioAplicable } from "@/lib/precios";

const CLAVE_ALMACENAMIENTO = "americans-finex:reserva:v2";
const VERSION_ALMACENAMIENTO = 2;
const CANTIDAD_MAXIMA = 999;

const ReservaContexto = createContext(null);

const ESTADO_INICIAL = { items: [], cargado: false };

function esItemValido(item) {
  return (
    item &&
    typeof item.productoId === "string" &&
    typeof item.nombre === "string" &&
    Number.isFinite(Number(item.cantidad)) &&
    Number(item.cantidad) > 0 &&
    Number.isFinite(Number(item.precio))
  );
}

function normalizarCantidad(valor, maximo = CANTIDAD_MAXIMA) {
  const cantidad = Math.trunc(Number(valor));
  if (!Number.isFinite(cantidad)) return 1;
  return Math.min(Math.max(1, maximo), Math.max(1, cantidad));
}

function limiteDe(item) {
  const stock = Number(item?.stockMaximo);
  return Number.isFinite(stock) && stock > 0 ? Math.min(CANTIDAD_MAXIMA, stock) : CANTIDAD_MAXIMA;
}

function reducir(estado, accion) {
  switch (accion.type) {
    case "CARGAR":
      return { items: accion.items.filter(esItemValido), cargado: true };

    case "AGREGAR": {
      const nuevo = {
        ...accion.item,
        cantidad: normalizarCantidad(accion.item.cantidad, limiteDe(accion.item)),
      };
      const existente = estado.items.find((item) => item.productoId === nuevo.productoId);

      if (!existente) return { ...estado, items: [...estado.items, nuevo] };

      return {
        ...estado,
        items: estado.items.map((item) =>
          item.productoId === nuevo.productoId
            ? {
                ...item,
                ...nuevo,
                cantidad: normalizarCantidad(item.cantidad + nuevo.cantidad, limiteDe(nuevo)),
              }
            : item,
        ),
      };
    }

    case "CAMBIAR_CANTIDAD":
      return {
        ...estado,
        items: estado.items.map((item) =>
          item.productoId === accion.productoId
            ? {
                ...item,
                cantidad: normalizarCantidad(accion.cantidad, limiteDe(item)),
              }
            : item,
        ),
      };

    case "QUITAR":
      return {
        ...estado,
        items: estado.items.filter((item) => item.productoId !== accion.productoId),
      };

    case "VACIAR":
      return { ...estado, items: [] };

    default:
      return estado;
  }
}

export function ReservaProvider({ children }) {
  const [estado, despachar] = useReducer(reducir, ESTADO_INICIAL);

  // Se lee después del montaje para no romper la hidratación: el HTML del
  // servidor no conoce localStorage.
  useEffect(() => {
    let items = [];

    try {
      const guardado = JSON.parse(window.localStorage.getItem(CLAVE_ALMACENAMIENTO) ?? "null");
      if (guardado?.version === VERSION_ALMACENAMIENTO && Array.isArray(guardado.items)) {
        items = guardado.items;
      }
    } catch {
      items = [];
    }

    despachar({ type: "CARGAR", items });
  }, []);

  useEffect(() => {
    if (!estado.cargado) return;

    try {
      window.localStorage.setItem(
        CLAVE_ALMACENAMIENTO,
        JSON.stringify({ version: VERSION_ALMACENAMIENTO, items: estado.items }),
      );
    } catch {
      // Almacenamiento no disponible (modo privado o cuota llena): se ignora.
    }
  }, [estado.items, estado.cargado]);

  const valor = useMemo(() => {
    const items = estado.items.map((item) => {
      const { tipoPrecio, precioUnitario } = precioAplicable(item.precio);
      return {
        ...item,
        tipoPrecio,
        precioUnitario,
        subtotal: multiplicar(precioUnitario, item.cantidad),
      };
    });

    const total = sumar(...items.map((item) => item.subtotal));
    const cantidadTotal = items.reduce((suma, item) => suma + item.cantidad, 0);

    return {
      items,
      total,
      cantidadTotal,
      cargado: estado.cargado,
      agregar: (item) => despachar({ type: "AGREGAR", item }),
      quitar: (productoId) => despachar({ type: "QUITAR", productoId }),
      cambiarCantidad: (productoId, cantidad) =>
        despachar({ type: "CAMBIAR_CANTIDAD", productoId, cantidad }),
      vaciar: () => despachar({ type: "VACIAR" }),
    };
  }, [estado.items, estado.cargado]);

  return <ReservaContexto.Provider value={valor}>{children}</ReservaContexto.Provider>;
}

export function useReserva() {
  const contexto = useContext(ReservaContexto);
  if (!contexto) throw new Error("useReserva debe usarse dentro de ReservaProvider.");
  return contexto;
}
