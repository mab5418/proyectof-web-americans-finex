"use client";

import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo, CampoArea } from "@/components/ui/campo";
import {
  detectarLenguajeOfensivo,
  MENSAJE_NOTAS_OFENSIVAS,
} from "@/lib/filtro-contenido";
import { errorNombre, errorTelefono } from "@/lib/validaciones";
import { useReserva } from "./reserva-provider";
import { ResumenReserva } from "./resumen-reserva";
import { SelectorSucursal } from "./selector-sucursal";

// Paso 2: datos del cliente y sucursal de retiro. Muestra la disponibilidad
// real de la sucursal elegida antes de permitir avanzar.
export function PasoDatos({
  sucursales = [],
  disponibilidad = {},
  datos,
  onCambiar,
  onAtras,
  onContinuar,
}) {
  const { items, total, cambiarCantidad } = useReserva();
  const [errores, setErrores] = useState({});

  function stockEnSucursal(productoId, sucursalId) {
    const fila = (disponibilidad[productoId] ?? []).find(
      (registro) => registro.sucursalId === sucursalId,
    );
    return fila?.stockDisponible ?? 0;
  }

  const faltantes = datos.sucursalId
    ? items
        .map((item) => ({
          ...item,
          disponible: stockEnSucursal(item.productoId, datos.sucursalId),
        }))
        .filter((item) => item.disponible < item.cantidad)
    : [];

  const sinStock = Boolean(datos.sucursalId) && faltantes.length > 0;

  function ajustarASucursal() {
    for (const item of faltantes) {
      if (item.disponible > 0) cambiarCantidad(item.productoId, item.disponible);
    }
  }

  function cambiar(clave, valor) {
    onCambiar({ ...datos, [clave]: valor });

    let mensaje;
    if (clave === "clienteNombre") mensaje = errorNombre(valor);
    if (clave === "clienteTelefono") mensaje = errorTelefono(valor);
    if (clave === "notas" && valor.trim() && detectarLenguajeOfensivo(valor)) {
      mensaje = MENSAJE_NOTAS_OFENSIVAS;
    }

    setErrores((actuales) => ({ ...actuales, [clave]: mensaje ?? undefined }));
  }

  function alEnviar(evento) {
    evento.preventDefault();

    const nuevos = {};
    const nombre = errorNombre(datos.clienteNombre);
    if (nombre) nuevos.clienteNombre = nombre;

    const telefono = errorTelefono(datos.clienteTelefono);
    if (telefono) nuevos.clienteTelefono = telefono;

    if (!datos.sucursalId) nuevos.sucursalId = "Selecciona la sucursal de retiro.";

    if (datos.notas.trim() && detectarLenguajeOfensivo(datos.notas)) {
      nuevos.notas = MENSAJE_NOTAS_OFENSIVAS;
    }

    if (sinStock) {
      nuevos.sucursalId =
        "La sucursal elegida no tiene stock suficiente. Ajusta las cantidades o elige otra sucursal.";
    }

    setErrores(nuevos);
    if (Object.keys(nuevos).length === 0) onContinuar();
  }

  return (
    <form onSubmit={alEnviar} noValidate className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="space-y-5 rounded-3xl border border-acero/10 bg-white p-6">
        <Campo
          etiqueta="Nombre completo"
          nombre="clienteNombre"
          id="clienteNombre"
          value={datos.clienteNombre}
          onChange={(evento) => cambiar("clienteNombre", evento.target.value)}
          error={errores.clienteNombre}
          ayuda="Solo letras y espacios."
          autoComplete="name"
          maxLength={120}
          requerido
        />

        <Campo
          etiqueta="Teléfono"
          nombre="clienteTelefono"
          id="clienteTelefono"
          tipo="tel"
          inputMode="numeric"
          value={datos.clienteTelefono}
          onChange={(evento) => cambiar("clienteTelefono", evento.target.value)}
          error={errores.clienteTelefono}
          ayuda="Solo números (7 a 15 dígitos)."
          autoComplete="tel"
          placeholder="Ej. 71234567"
          maxLength={15}
          requerido
        />

        <SelectorSucursal
          sucursales={sucursales}
          valor={datos.sucursalId}
          onChange={(sucursalId) => cambiar("sucursalId", sucursalId)}
          error={errores.sucursalId}
        />

        {datos.sucursalId ? (
          <div className="rounded-2xl border border-acero/10 bg-arena/20 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acero/50">
              Cantidades según la sucursal
            </p>
            <ul className="mt-3 space-y-2">
              {items.map((item) => {
                const disponible = stockEnSucursal(item.productoId, datos.sucursalId);
                const maximo = Math.max(1, disponible);

                return (
                  <li
                    key={item.productoId}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <span className="min-w-0 flex-1 truncate text-acero/75">{item.nombre}</span>

                    <span className="inline-flex h-8 items-center rounded-full border border-acero/15 bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          cambiarCantidad(item.productoId, Math.max(1, item.cantidad - 1))
                        }
                        disabled={item.cantidad <= 1}
                        aria-label={`Quitar una unidad de ${item.nombre}`}
                        className="grid h-full w-8 place-items-center rounded-l-full text-acero disabled:opacity-30"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={maximo}
                        inputMode="numeric"
                        value={item.cantidad}
                        onChange={(evento) =>
                          cambiarCantidad(
                            item.productoId,
                            Math.min(
                              Math.max(1, Math.trunc(Number(evento.target.value) || 1)),
                              maximo,
                            ),
                          )
                        }
                        aria-label={`Cantidad de ${item.nombre} en la sucursal`}
                        className="h-full w-10 border-x border-acero/10 bg-transparent text-center text-xs text-acero outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          cambiarCantidad(
                            item.productoId,
                            Math.min(disponible, item.cantidad + 1),
                          )
                        }
                        disabled={disponible === 0 || item.cantidad >= disponible}
                        aria-label={`Añadir una unidad de ${item.nombre}`}
                        className="grid h-full w-8 place-items-center rounded-r-full text-acero disabled:opacity-30"
                      >
                        +
                      </button>
                    </span>

                    <span
                      className={`w-20 text-right text-xs ${
                        disponible < item.cantidad ? "font-medium text-rojo" : "text-acero/50"
                      }`}
                    >
                      {disponible} disp.
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {sinStock ? (
          <div
            role="alert"
            className="rounded-2xl border border-rojo/20 bg-rojo/5 p-4 text-sm text-rojo"
          >
            <p className="font-medium">
              La sucursal seleccionada no tiene stock suficiente para tu reserva:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs">
              {faltantes.map((item) => (
                <li key={item.productoId}>
                  {item.nombre}: pides {item.cantidad}, hay {item.disponible} disponible(s).
                </li>
              ))}
            </ul>
            {faltantes.some((item) => item.disponible > 0) ? (
              <button
                type="button"
                onClick={ajustarASucursal}
                className="mt-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-rojo shadow-sm hover:bg-rojo/10"
              >
                Ajustar cantidades a esta sucursal
              </button>
            ) : (
              <p className="mt-2 text-xs">
                Elige otra sucursal o retira los productos sin stock.
              </p>
            )}
          </div>
        ) : datos.sucursalId ? (
          <p role="status" className="rounded-2xl bg-verde/5 px-4 py-3 text-xs font-medium text-verde">
            Hay stock disponible en esta sucursal para todos tus productos.
          </p>
        ) : null}

        <CampoArea
          etiqueta="Notas (opcional)"
          nombre="notas"
          id="notas"
          value={datos.notas}
          onChange={(evento) => cambiar("notas", evento.target.value)}
          error={errores.notas}
          maxLength={1000}
          ayuda="Cualquier detalle que debamos conocer sobre tu reserva."
        />

        <div className="flex flex-wrap gap-3 pt-1">
          <Boton variante="contorno" onClick={onAtras}>
            Volver
          </Boton>
          <Boton type="submit">Continuar</Boton>
        </div>
      </div>

      <aside>
        <ResumenReserva lineas={items} total={total} />
      </aside>
    </form>
  );
}
