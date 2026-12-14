"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { api, esErrorApi } from "@/lib/api-client";
import { EstadoReserva, MetodoPago } from "@/lib/constantes";
import { prepararAudioSonido, reproducirSonido } from "@/lib/sonidos";

const METODOS = [
  { valor: MetodoPago.EFECTIVO, etiqueta: "Efectivo" },
  { valor: MetodoPago.QR, etiqueta: "QR" },
  { valor: MetodoPago.OTRO, etiqueta: "Otro" },
];

// Acciones permitidas del vendedor sobre una reserva:
// - Pasar a "Lista para entrega".
// - Cancelar (libera el stock reservado).
// - Confirmar la venta (descuenta stock y crea la venta/comprobante).
export function AccionesReserva({ reserva }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(null);
  const [error, setError] = useState(null);
  const [metodoPago, setMetodoPago] = useState(MetodoPago.EFECTIVO);
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState("");

  const activa =
    reserva.estado === EstadoReserva.PENDIENTE ||
    reserva.estado === EstadoReserva.LISTA_ENTREGA;

  if (!activa) return null;

  async function cambiarEstado(estado, motivoCancelacion) {
    prepararAudioSonido();
    setCargando(estado);
    setError(null);

    try {
      await api.actualizar(`/vendedor/reservas/${reserva.id}/estado`, {
        estado,
        ...(motivoCancelacion ? { motivoCancelacion } : {}),
      });
      reproducirSonido("confirmacion");
      setCancelando(false);
      setMotivo("");
      router.refresh();
    } catch (err) {
      setError(esErrorApi(err) ? err.mensaje : "No se pudo actualizar la reserva.");
    } finally {
      setCargando(null);
    }
  }

  async function confirmarVenta() {
    prepararAudioSonido();
    setCargando("venta");
    setError(null);

    try {
      const respuesta = await api.crear("/vendedor/ventas", {
        reservaId: reserva.id,
        metodoPago,
      });
      reproducirSonido("exito");
      router.push(`/vendedor/ventas/${respuesta.data.id}/comprobante`);
    } catch (err) {
      setError(esErrorApi(err) ? err.mensaje : "No se pudo confirmar la venta.");
    } finally {
      setCargando(null);
    }
  }

  return (
    <div className="mt-4 border-t border-acero/10 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        {reserva.estado === EstadoReserva.PENDIENTE ? (
          <Boton
            tamano="sm"
            variante="secundario"
            onClick={() => cambiarEstado(EstadoReserva.LISTA_ENTREGA)}
            cargando={cargando === EstadoReserva.LISTA_ENTREGA}
          >
            Marcar lista para entrega
          </Boton>
        ) : null}

        <label htmlFor={`metodo-${reserva.id}`} className="sr-only">
          Método de pago
        </label>
        <select
          id={`metodo-${reserva.id}`}
          value={metodoPago}
          onChange={(evento) => setMetodoPago(evento.target.value)}
          className="h-9 rounded-full border border-acero/15 bg-white px-3 text-xs text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        >
          {METODOS.map((metodo) => (
            <option key={metodo.valor} value={metodo.valor}>
              {metodo.etiqueta}
            </option>
          ))}
        </select>

        <Boton tamano="sm" onClick={confirmarVenta} cargando={cargando === "venta"}>
          Confirmar venta
        </Boton>

        <Boton
          tamano="sm"
          variante="fantasma"
          className="text-rojo hover:bg-rojo/5"
          onClick={() => setCancelando((valor) => !valor)}
        >
          Cancelar reserva
        </Boton>
      </div>

      {cancelando ? (
        <div className="mt-3 rounded-2xl border border-rojo/20 bg-rojo/5 p-3">
          <label htmlFor={`motivo-${reserva.id}`} className="text-xs font-medium text-rojo">
            Motivo de cancelación (opcional)
          </label>
          <input
            id={`motivo-${reserva.id}`}
            value={motivo}
            onChange={(evento) => setMotivo(evento.target.value)}
            maxLength={500}
            className="mt-1 h-9 w-full rounded-xl border border-rojo/20 bg-white px-3 text-sm text-acero focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/20"
          />
          <div className="mt-2 flex gap-2">
            <Boton
              tamano="sm"
              variante="peligro"
              onClick={() => cambiarEstado(EstadoReserva.CANCELADA, motivo.trim() || undefined)}
              cargando={cargando === EstadoReserva.CANCELADA}
            >
              Confirmar cancelación
            </Boton>
            <Boton tamano="sm" variante="fantasma" onClick={() => setCancelando(false)}>
              Descartar
            </Boton>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-xl bg-rojo/5 px-3 py-2 text-xs text-rojo">
          {error}
        </p>
      ) : null}
    </div>
  );
}
