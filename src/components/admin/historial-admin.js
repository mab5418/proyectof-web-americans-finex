import Link from "next/link";

import { Paginacion } from "@/components/ui/paginacion";
import { formatearFechaHora } from "@/lib/fechas";
import { aTexto } from "@/lib/dinero";

const SECCIONES = [
  { clave: "productos", etiqueta: "Productos y precios" },
  { clave: "inventario", etiqueta: "Movimientos de inventario" },
  { clave: "actividad", etiqueta: "Actividad de usuarios" },
];

function hrefCon(seccion, filtros, cambios = {}) {
  const combinado = { ...filtros, ...cambios };
  const parametros = new URLSearchParams();
  parametros.set("seccion", seccion);
  if (combinado.productoId) parametros.set("productoId", combinado.productoId);
  if (combinado.sucursalId) parametros.set("sucursalId", combinado.sucursalId);
  if (Number(combinado.pagina) > 1) parametros.set("pagina", String(combinado.pagina));
  return `/admin/historial?${parametros.toString()}`;
}

function clavesCambiadas(antes, despues) {
  if (!despues || typeof despues !== "object") return [];
  return Object.keys(despues).filter(
    (clave) => JSON.stringify(antes?.[clave] ?? null) !== JSON.stringify(despues[clave]),
  );
}

function textoDetalle(detalle) {
  if (!detalle) return "—";
  const texto = JSON.stringify(detalle);
  return texto.length > 80 ? `${texto.slice(0, 80)}…` : texto;
}

const CLASES_TIPO = {
  ENTRADA: "bg-verde/10 text-verde",
  AJUSTE: "bg-azul/10 text-azul",
  RESERVA: "bg-arena text-acero/70",
  LIBERACION_RESERVA: "bg-rojo/10 text-rojo",
  VENTA: "bg-acero/10 text-acero",
};

function TablaProductos({ filas }) {
  return (
    <table className="w-full min-w-[44rem] text-left text-sm">
      <thead>
        <tr className="border-b border-acero/10 text-xs uppercase tracking-wide text-acero/40">
          <th className="px-4 py-3 font-medium">Fecha</th>
          <th className="px-4 py-3 font-medium">Producto</th>
          <th className="px-4 py-3 font-medium">Acción</th>
          <th className="px-4 py-3 font-medium">Usuario</th>
          <th className="px-4 py-3 font-medium">Campos modificados</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={fila.id} className="border-b border-acero/5 last:border-0">
            <td className="px-4 py-3 text-acero/60">{formatearFechaHora(fila.creadaEn)}</td>
            <td className="px-4 py-3">
              <Link
                href={`/productos/${fila.producto?.slug ?? ""}`}
                className="font-medium text-acero hover:text-azul"
              >
                {fila.producto?.nombre ?? "Producto eliminado"}
              </Link>
            </td>
            <td className="px-4 py-3">
              <span className="rounded-full bg-arena px-2 py-0.5 text-[11px] font-medium text-acero/70">
                {fila.accion}
              </span>
            </td>
            <td className="px-4 py-3 text-acero/70">{fila.usuario?.nombre ?? "Sistema"}</td>
            <td className="px-4 py-3 text-xs text-acero/50">
              {clavesCambiadas(fila.antes, fila.despues).join(", ") || "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TablaInventario({ filas }) {
  return (
    <table className="w-full min-w-[56rem] text-left text-sm">
      <thead>
        <tr className="border-b border-acero/10 text-xs uppercase tracking-wide text-acero/40">
          <th className="px-4 py-3 font-medium">Fecha</th>
          <th className="px-4 py-3 font-medium">Producto</th>
          <th className="px-4 py-3 font-medium">Sucursal</th>
          <th className="px-4 py-3 font-medium">Tipo</th>
          <th className="px-4 py-3 text-right font-medium">Stock</th>
          <th className="px-4 py-3 text-right font-medium">Reservado</th>
          <th className="px-4 py-3 font-medium">Usuario</th>
          <th className="px-4 py-3 font-medium">Motivo</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={fila.id} className="border-b border-acero/5 last:border-0">
            <td className="px-4 py-3 text-acero/60">{formatearFechaHora(fila.creadaEn)}</td>
            <td className="px-4 py-3 font-medium text-acero">{fila.producto?.nombre ?? "—"}</td>
            <td className="px-4 py-3 text-acero/70">{fila.sucursal?.nombre ?? "—"}</td>
            <td className="px-4 py-3">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  CLASES_TIPO[fila.tipo] ?? "bg-arena text-acero/70"
                }`}
              >
                {fila.tipo}
              </span>
            </td>
            <td className="px-4 py-3 text-right text-acero/70">
              {fila.stockAnterior} → {fila.stockPosterior}
              <span className="ml-1 text-xs text-acero/40">
                ({fila.deltaStock >= 0 ? "+" : ""}
                {fila.deltaStock})
              </span>
            </td>
            <td className="px-4 py-3 text-right text-acero/70">
              {fila.reservadoAnterior} → {fila.reservadoPosterior}
              <span className="ml-1 text-xs text-acero/40">
                ({fila.deltaReservado >= 0 ? "+" : ""}
                {fila.deltaReservado})
              </span>
            </td>
            <td className="px-4 py-3 text-acero/70">{fila.usuario?.nombre ?? "Sistema"}</td>
            <td className="px-4 py-3 text-xs text-acero/50">{fila.motivo ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TablaActividad({ filas }) {
  return (
    <table className="w-full min-w-[48rem] text-left text-sm">
      <thead>
        <tr className="border-b border-acero/10 text-xs uppercase tracking-wide text-acero/40">
          <th className="px-4 py-3 font-medium">Fecha</th>
          <th className="px-4 py-3 font-medium">Acción</th>
          <th className="px-4 py-3 font-medium">Usuario</th>
          <th className="px-4 py-3 font-medium">Sucursal</th>
          <th className="px-4 py-3 font-medium">Entidad</th>
          <th className="px-4 py-3 font-medium">Detalle</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={fila.id} className="border-b border-acero/5 last:border-0">
            <td className="px-4 py-3 text-acero/60">{formatearFechaHora(fila.creadaEn)}</td>
            <td className="px-4 py-3">
              <span className="rounded-full bg-arena px-2 py-0.5 text-[11px] font-medium text-acero/70">
                {fila.accion}
              </span>
            </td>
            <td className="px-4 py-3 text-acero/70">{fila.usuario?.nombre ?? "Sistema"}</td>
            <td className="px-4 py-3 text-acero/70">{fila.sucursal?.nombre ?? "—"}</td>
            <td className="px-4 py-3 text-acero/70">
              {fila.entidadTipo ?? "—"}
              {fila.entidadId ? (
                <span className="block font-mono text-[10px] text-acero/40">
                  {fila.entidadId.slice(0, 8)}…
                </span>
              ) : null}
            </td>
            <td className="px-4 py-3 text-xs text-acero/50" title={JSON.stringify(fila.detalle ?? {})}>
              {textoDetalle(fila.detalle)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function HistorialAdmin({
  seccion = "productos",
  filas = [],
  meta,
  filtros = {},
  productos = [],
  sucursales = [],
}) {
  const totalPaginas = Math.max(1, Math.ceil((meta?.total ?? 0) / (meta?.limite || 15)));

  return (
    <section>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
          Historial
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          Registros de solo lectura: no se editan ni se eliminan.
        </p>
      </div>

      <nav aria-label="Secciones del historial" className="mt-5 flex flex-wrap gap-2">
        {SECCIONES.map((item) => (
          <Link
            key={item.clave}
            href={hrefCon(item.clave, filtros, { pagina: 1 })}
            aria-current={seccion === item.clave ? "page" : undefined}
            className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              seccion === item.clave
                ? "border-azul bg-azul text-white"
                : "border-acero/15 bg-white text-acero/70 hover:border-azul/40 hover:text-azul"
            }`}
          >
            {item.etiqueta}
          </Link>
        ))}
      </nav>

      <form
        action="/admin/historial"
        method="get"
        className="mt-4 flex flex-wrap items-end gap-3"
      >
        <input type="hidden" name="seccion" value={seccion} />

        {seccion !== "actividad" ? (
          <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
            Producto
            <select
              name="productoId"
              defaultValue={filtros.productoId ?? ""}
              className="h-9 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
            >
              <option value="">Todos</option>
              {productos.map((producto) => (
                <option key={producto.id} value={producto.id}>
                  {producto.nombre}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {seccion !== "productos" ? (
          <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
            Sucursal
            <select
              name="sucursalId"
              defaultValue={filtros.sucursalId ?? ""}
              className="h-9 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
            >
              <option value="">Todas</option>
              {sucursales.map((sucursal) => (
                <option key={sucursal.id} value={sucursal.id}>
                  {sucursal.nombre}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <button
          type="submit"
          className="inline-flex h-9 items-center rounded-full bg-azul px-5 text-sm font-medium text-white transition-colors hover:bg-azul/90"
        >
          Filtrar
        </button>
      </form>

      {filas.length === 0 ? (
        <p className="mt-5 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-10 text-center text-sm text-acero/60">
          Sin registros para mostrar.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-3xl border border-acero/10 bg-white shadow-sm">
          {seccion === "productos" ? <TablaProductos filas={filas} /> : null}
          {seccion === "inventario" ? <TablaInventario filas={filas} /> : null}
          {seccion === "actividad" ? <TablaActividad filas={filas} /> : null}
        </div>
      )}

      <Paginacion
        className="mt-6"
        pagina={meta?.pagina ?? 1}
        totalPaginas={totalPaginas}
        hrefPagina={(pagina) => hrefCon(seccion, filtros, { pagina })}
      />
    </section>
  );
}
