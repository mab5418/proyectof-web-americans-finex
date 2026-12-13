import Link from "next/link";

import { Paginacion } from "@/components/ui/paginacion";
import { EstadoReserva } from "@/lib/constantes";
import { aTexto } from "@/lib/dinero";
import { formatearFechaHora } from "@/lib/fechas";
import { AccionesReserva } from "./acciones-reserva";

const ETIQUETAS = {
  [EstadoReserva.PENDIENTE]: "Pendiente",
  [EstadoReserva.LISTA_ENTREGA]: "Lista para entrega",
  [EstadoReserva.COMPLETADA]: "Completada",
  [EstadoReserva.CANCELADA]: "Cancelada",
};

const CLASES_BADGE = {
  [EstadoReserva.PENDIENTE]: "bg-azul/10 text-azul",
  [EstadoReserva.LISTA_ENTREGA]: "bg-verde/10 text-verde",
  [EstadoReserva.COMPLETADA]: "bg-acero/10 text-acero",
  [EstadoReserva.CANCELADA]: "bg-rojo/10 text-rojo",
};

export function BandejaReservas({ reservas = [], meta, filtros = {} }) {
  const totalPaginas = Math.max(1, Math.ceil((meta?.total ?? 0) / (meta?.limite || 10)));

  function hrefCon(cambios = {}) {
    const combinado = { ...filtros, ...cambios };
    const parametros = new URLSearchParams();
    if (combinado.q) parametros.set("q", combinado.q);
    if (combinado.estado) parametros.set("estado", combinado.estado);
    if (Number(combinado.pagina) > 1) parametros.set("pagina", String(combinado.pagina));
    const texto = parametros.toString();
    return texto ? `/vendedor?${texto}` : "/vendedor";
  }

  return (
    <section aria-labelledby="bandeja-titulo">
      <div>
        <h1
          id="bandeja-titulo"
          className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
        >
          Reservas
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          {meta?.total ?? 0} reservas registradas en tu sucursal
        </p>
      </div>

      <form
        action="/vendedor"
        method="get"
        className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          name="q"
          type="search"
          defaultValue={filtros.q ?? ""}
          placeholder="Código o cliente"
          aria-label="Buscar reservas"
          className="h-10 flex-1 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        />

        <select
          name="estado"
          defaultValue={filtros.estado ?? ""}
          aria-label="Filtrar por estado"
          className="h-10 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        >
          <option value="">Todos los estados</option>
          <option value={EstadoReserva.PENDIENTE}>Pendientes</option>
          <option value={EstadoReserva.LISTA_ENTREGA}>Listas para entrega</option>
          <option value={EstadoReserva.COMPLETADA}>Completadas</option>
          <option value={EstadoReserva.CANCELADA}>Canceladas</option>
        </select>

        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-full bg-azul px-5 text-sm font-medium text-white transition-colors hover:bg-azul/90"
        >
          Filtrar
        </button>

        {filtros.q || filtros.estado ? (
          <Link href="/vendedor" className="text-sm font-medium text-azul hover:underline">
            Limpiar
          </Link>
        ) : null}
      </form>

      {reservas.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-10 text-center text-sm text-acero/60">
          No hay reservas que coincidan con el filtro.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {reservas.map((reserva) => (
            <li
              key={reserva.id}
              className="rounded-3xl border border-acero/10 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-acero">{reserva.codigo}</p>
                  <p className="mt-1 text-sm font-medium text-acero">{reserva.clienteNombre}</p>
                  <p className="text-xs text-acero/50">
                    {reserva.clienteTelefono} · {formatearFechaHora(reserva.creadaEn)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${CLASES_BADGE[reserva.estado] ?? "bg-arena text-acero"}`}
                >
                  {ETIQUETAS[reserva.estado] ?? reserva.estado}
                </span>
              </div>

              <ul className="mt-4 space-y-1 text-sm text-acero/65">
                {reserva.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate">
                      {item.productoNombre} × {item.cantidad}
                    </span>
                    <span className="shrink-0">Bs {aTexto(item.subtotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center justify-between border-t border-acero/10 pt-3 text-sm">
                <span className="text-acero/60">Total</span>
                <span className="font-semibold text-acero">Bs {aTexto(reserva.total)}</span>
              </div>

              <AccionesReserva
                reserva={{
                  id: reserva.id,
                  codigo: reserva.codigo,
                  estado: reserva.estado,
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <Paginacion
        className="mt-8"
        pagina={meta?.pagina ?? 1}
        totalPaginas={totalPaginas}
        hrefPagina={(pagina) => hrefCon({ pagina })}
      />
    </section>
  );
}
