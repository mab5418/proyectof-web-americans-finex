"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { api, esErrorApi } from "@/lib/api-client";
import { aTexto } from "@/lib/dinero";
import { reproducirSonido, prepararAudioSonido } from "@/lib/sonidos";
import { enlaceWhatsApp, mensajeReserva } from "@/lib/whatsapp";
import { useReserva } from "./reserva-provider";
import { ResumenReserva } from "./resumen-reserva";

// Paso 3: confirmación final. El servidor recalcula precios y valida stock;
// aquí solo se envían productoId y cantidad.
export function PasoConfirmacion({ datos, sucursal, onAtras }) {
  const { items, total, vaciar } = useReserva();
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  async function confirmar() {
    if (enviando) return;

    prepararAudioSonido();
    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.crear("/reservas", {
        sucursalId: datos.sucursalId,
        clienteNombre: datos.clienteNombre.trim(),
        clienteTelefono: datos.clienteTelefono.trim(),
        notas: datos.notas.trim() || undefined,
        items: items.map((item) => ({ productoId: item.productoId, cantidad: item.cantidad })),
      });

      const reserva = respuesta.data;

      // Enlace generado por el servidor con el mensaje completo; si faltara,
      // se reconstruye con los datos de la reserva.
      const enlace =
        reserva.enlaceWhatsApp ??
        enlaceWhatsApp(
          mensajeReserva({
            codigo: reserva.codigo,
            total: reserva.total,
            sucursal: reserva.sucursal ?? sucursal,
            items:
              reserva.items ??
              items.map((item) => ({
                productoNombre: item.nombre,
                cantidad: item.cantidad,
                subtotal: item.subtotal,
              })),
          }),
        );

      vaciar();
      reproducirSonido("exito");

      // Puede ser bloqueado por el navegador; la página de rastreo siempre
      // muestra el enlace directo a WhatsApp como respaldo.
      window.open(enlace, "_blank", "noopener,noreferrer");

      router.push(`/rastreo/${encodeURIComponent(reserva.codigo)}`);
    } catch (err) {
      setError(
        esErrorApi(err)
          ? err
          : { mensaje: "No se pudo crear la reserva. Inténtalo de nuevo.", estado: 0 },
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="space-y-4">
        <div className="rounded-3xl border border-acero/10 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
            Datos de la reserva
          </h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-acero/50">Cliente</dt>
              <dd className="font-medium text-acero">{datos.clienteNombre}</dd>
            </div>
            <div>
              <dt className="text-xs text-acero/50">Teléfono</dt>
              <dd className="font-medium text-acero">{datos.clienteTelefono}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-acero/50">Sucursal de retiro</dt>
              <dd className="font-medium text-acero">
                {sucursal ? `${sucursal.nombre} – ${sucursal.direccion}` : "Sin seleccionar"}
              </dd>
            </div>
            {datos.notas.trim() ? (
              <div className="sm:col-span-2">
                <dt className="text-xs text-acero/50">Notas</dt>
                <dd className="text-acero/70">{datos.notas}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-rojo/20 bg-rojo/5 p-4 text-sm text-rojo"
          >
            <p className="font-medium">{error.mensaje}</p>
            {error.estado === 409 ? (
              <p className="mt-1 text-rojo/80">
                Revisa la disponibilidad de los productos o ajusta las cantidades.
              </p>
            ) : null}
            {error.estado === 400 ? (
              <p className="mt-1 text-rojo/80">Revisa los datos ingresados.</p>
            ) : null}
          </div>
        ) : null}

        <p className="text-xs leading-relaxed text-acero/50">
          Al confirmar, tu reserva quedará pendiente de revisión por el equipo. Después podrás
          enviar el detalle por WhatsApp desde la página de seguimiento.
        </p>

        <div className="flex flex-wrap gap-3">
          <Boton variante="contorno" onClick={onAtras} disabled={enviando}>
            Volver
          </Boton>
          <Boton onClick={confirmar} cargando={enviando} disabled={!sucursal}>
            Confirmar reserva
          </Boton>
        </div>
      </div>

      <aside>
        <ResumenReserva lineas={items} total={total} />
        <p className="mt-3 text-right text-xs text-acero/50">Total a reservar: Bs {aTexto(total)}</p>
      </aside>
    </div>
  );
}
