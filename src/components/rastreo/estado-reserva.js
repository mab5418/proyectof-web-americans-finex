import Link from "next/link";

import { Boton } from "@/components/ui/boton";
import { EstadoReserva as Estados } from "@/lib/constantes";
import { aTexto } from "@/lib/dinero";

const ETIQUETAS = {
  [Estados.PENDIENTE]: "Pendiente",
  [Estados.LISTA_ENTREGA]: "Lista para entrega",
  [Estados.COMPLETADA]: "Completada",
  [Estados.CANCELADA]: "Cancelada",
};

const ETAPAS = [
  {
    estado: Estados.PENDIENTE,
    titulo: "Reserva registrada",
    detalle: "Recibimos tu reserva y está siendo revisada por nuestro equipo.",
  },
  {
    estado: Estados.LISTA_ENTREGA,
    titulo: "Lista para entrega",
    detalle: "Preparamos tus productos. Puedes acercarte a la sucursal de retiro.",
  },
  {
    estado: Estados.COMPLETADA,
    titulo: "Completada",
    detalle: "La reserva fue entregada.",
  },
];

const FORMATO_FECHA = new Intl.DateTimeFormat("es-BO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/La_Paz",
});

function mostrarFecha(valor) {
  return valor ? FORMATO_FECHA.format(new Date(valor)) : null;
}

function indiceActual(estado) {
  if (estado === Estados.COMPLETADA) return 2;
  if (estado === Estados.LISTA_ENTREGA) return 1;
  return 0;
}

const CLASES_BADGE = {
  [Estados.PENDIENTE]: "bg-azul/10 text-azul",
  [Estados.LISTA_ENTREGA]: "bg-verde/10 text-verde",
  [Estados.COMPLETADA]: "bg-acero/10 text-acero",
  [Estados.CANCELADA]: "bg-rojo/10 text-rojo",
};

// Seguimiento público de una reserva por código, sin necesidad de cuenta.
// Solo muestra los datos que devuelve el servicio público.
export function EstadoReserva({ reserva, enlaceWhatsApp }) {
  const cancelada = reserva.estado === Estados.CANCELADA;
  const actual = indiceActual(reserva.estado);
  const fechas = {
    [Estados.PENDIENTE]: reserva.creadaEn,
    [Estados.LISTA_ENTREGA]: reserva.listaEn,
    [Estados.COMPLETADA]: reserva.completadaEn,
  };
  const items = reserva.items ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section
        className="rounded-3xl border border-acero/10 bg-white p-6 sm:p-8"
        aria-labelledby="estado-titulo"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-acero/40">
          Seguimiento de reserva
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1
            id="estado-titulo"
            className="font-mono text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
          >
            {reserva.codigo}
          </h1>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${CLASES_BADGE[reserva.estado] ?? "bg-arena text-acero"}`}
          >
            {ETIQUETAS[reserva.estado] ?? reserva.estado}
          </span>
        </div>

        <p className="mt-2 text-sm text-acero/60">A nombre de {reserva.clienteNombre}</p>

        {cancelada ? (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-rojo/20 bg-rojo/5 p-4 text-sm text-rojo"
          >
            <p className="font-medium">Esta reserva fue cancelada.</p>
            {reserva.canceladaEn ? (
              <p className="mt-1 text-rojo/80">Fecha: {mostrarFecha(reserva.canceladaEn)}</p>
            ) : null}
            <p className="mt-1 text-rojo/80">Si tienes dudas, escríbenos por WhatsApp.</p>
          </div>
        ) : (
          <ol className="mt-8">
            {ETAPAS.map((etapa, indice) => {
              const hecha = indice < actual;
              const esActual = indice === actual;
              const activa = hecha || esActual;

              return (
                <li key={etapa.estado} className="relative flex gap-4 pb-8 last:pb-0">
                  {indice < ETAPAS.length - 1 ? (
                    <span
                      className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px ${hecha ? "bg-verde" : "bg-acero/15"}`}
                      aria-hidden="true"
                    />
                  ) : null}

                  <span
                    className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      hecha
                        ? "bg-verde text-white"
                        : esActual
                          ? "bg-azul text-white"
                          : "bg-arena text-acero/40"
                    }`}
                  >
                    {hecha ? "✓" : indice + 1}
                  </span>

                  <div>
                    <p
                      className={`text-sm font-semibold ${activa ? "text-acero" : "text-acero/40"}`}
                    >
                      {etapa.titulo}
                    </p>
                    <p
                      className={`mt-0.5 text-sm ${activa ? "text-acero/60" : "text-acero/35"}`}
                    >
                      {etapa.detalle}
                    </p>
                    {fechas[etapa.estado] ? (
                      <p className="mt-1 text-xs text-acero/40">
                        {mostrarFecha(fechas[etapa.estado])}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <aside className="space-y-4">
        <div className="rounded-3xl border border-acero/10 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
            Sucursal de retiro
          </h2>
          <p className="mt-3 font-semibold text-acero">{reserva.sucursal?.nombre ?? "Por definir"}</p>
          {reserva.sucursal?.direccion ? (
            <p className="mt-1 text-sm leading-relaxed text-acero/60">
              {reserva.sucursal.direccion}
            </p>
          ) : null}
          {reserva.sucursal?.ciudad ? (
            <p className="text-sm text-acero/60">{reserva.sucursal.ciudad}</p>
          ) : null}
        </div>

        <div className="rounded-3xl border border-acero/10 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
            Detalle
          </h2>
          <ul className="mt-3 space-y-3 text-sm">
            {items.map((item, indice) => (
              <li
                key={`${item.productoNombre}-${indice}`}
                className="flex items-start justify-between gap-3"
              >
                <span className="min-w-0 text-acero/70">
                  <span className="block">{item.productoNombre}</span>
                  <span className="text-xs text-acero/45">
                    {item.cantidad} × Bs {aTexto(item.precioUnitario)}
                    {item.tipoPrecio === "MAYOR" ? " (mayorista)" : ""}
                  </span>
                </span>
                <span className="shrink-0 font-medium text-acero">Bs {aTexto(item.subtotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-acero/10 pt-3 text-base font-semibold text-acero">
            <span>Total</span>
            <span>Bs {aTexto(reserva.total)}</span>
          </div>

          <p className="mt-2 text-xs text-acero/45">
            Reserva creada: {mostrarFecha(reserva.creadaEn)}
          </p>
        </div>

        {enlaceWhatsApp ? (
          <Boton
            href={enlaceWhatsApp}
            variante="whatsapp"
            className="w-full"
            target="_blank"
            rel="noopener noreferrer"
          >
            Enviar por WhatsApp
          </Boton>
        ) : null}

        <Boton href="/productos" variante="contorno" className="w-full">
          Seguir comprando
        </Boton>

        <p className="text-center text-xs text-acero/40">
          ¿Perdiste tu código?{" "}
          <Link href="/rastreo" className="text-azul hover:underline">
            Consúltalo aquí
          </Link>
        </p>
      </aside>
    </div>
  );
}
