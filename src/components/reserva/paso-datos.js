"use client";

import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo, CampoArea } from "@/components/ui/campo";
import { useReserva } from "./reserva-provider";
import { ResumenReserva } from "./resumen-reserva";
import { SelectorSucursal } from "./selector-sucursal";

// Paso 2: datos del cliente y sucursal de retiro.
export function PasoDatos({ sucursales = [], datos, onCambiar, onAtras, onContinuar }) {
  const { items, total } = useReserva();
  const [errores, setErrores] = useState({});

  function alEnviar(evento) {
    evento.preventDefault();

    const nuevos = {};
    if (datos.clienteNombre.trim().length < 2) {
      nuevos.clienteNombre = "Escribe tu nombre completo.";
    }
    if (datos.clienteTelefono.trim().length < 6) {
      nuevos.clienteTelefono = "Escribe un teléfono de contacto.";
    }
    if (!datos.sucursalId) {
      nuevos.sucursalId = "Selecciona la sucursal de retiro.";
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
          onChange={(evento) => onCambiar({ ...datos, clienteNombre: evento.target.value })}
          error={errores.clienteNombre}
          autoComplete="name"
          maxLength={120}
          requerido
        />

        <Campo
          etiqueta="Teléfono"
          nombre="clienteTelefono"
          id="clienteTelefono"
          tipo="tel"
          inputMode="tel"
          value={datos.clienteTelefono}
          onChange={(evento) => onCambiar({ ...datos, clienteTelefono: evento.target.value })}
          error={errores.clienteTelefono}
          autoComplete="tel"
          placeholder="Ej. 71234567"
          maxLength={30}
          requerido
        />

        <SelectorSucursal
          sucursales={sucursales}
          valor={datos.sucursalId}
          onChange={(sucursalId) => onCambiar({ ...datos, sucursalId })}
          error={errores.sucursalId}
        />

        <CampoArea
          etiqueta="Notas (opcional)"
          nombre="notas"
          id="notas"
          value={datos.notas}
          onChange={(evento) => onCambiar({ ...datos, notas: evento.target.value })}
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
