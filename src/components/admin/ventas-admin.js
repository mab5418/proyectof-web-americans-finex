import { Paginacion } from "@/components/ui/paginacion";
import { aTexto } from "@/lib/dinero";
import { formatearFechaHora } from "@/lib/fechas";

const ORIGENES = { RESERVA: "Reserva", MOSTRADOR: "Mostrador" };
const METODOS = { EFECTIVO: "Efectivo", QR: "QR", OTRO: "Otro" };

export function VentasAdmin({ ventas = [], meta, sucursales = [], filtros = {} }) {
  const totalPaginas = Math.max(1, Math.ceil((meta?.total ?? 0) / (meta?.limite || 20)));

  function hrefCon(cambios = {}) {
    const combinado = { ...filtros, ...cambios };
    const parametros = new URLSearchParams();
    if (combinado.sucursalId) parametros.set("sucursalId", combinado.sucursalId);
    if (combinado.desde) parametros.set("desde", combinado.desde);
    if (combinado.hasta) parametros.set("hasta", combinado.hasta);
    if (Number(combinado.pagina) > 1) parametros.set("pagina", String(combinado.pagina));
    const texto = parametros.toString();
    return texto ? `/admin/ventas?${texto}` : "/admin/ventas";
  }

  return (
    <section>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">Ventas</h1>
        <p className="mt-1 text-sm text-acero/60">
          {meta?.total ?? 0} ventas registradas en el sistema.
        </p>
      </div>

      <form
        action="/admin/ventas"
        method="get"
        className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
          Sucursal
          <select
            name="sucursalId"
            defaultValue={filtros.sucursalId ?? ""}
            className="h-10 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
          >
            <option value="">Todas</option>
            {sucursales.map((sucursal) => (
              <option key={sucursal.id} value={sucursal.id}>
                {sucursal.nombre}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
          Desde
          <input
            type="date"
            name="desde"
            defaultValue={filtros.desde ?? ""}
            className="h-10 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
          Hasta
          <input
            type="date"
            name="hasta"
            defaultValue={filtros.hasta ?? ""}
            className="h-10 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
          />
        </label>

        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-full bg-azul px-5 text-sm font-medium text-white transition-colors hover:bg-azul/90"
        >
          Filtrar
        </button>
      </form>

      {ventas.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-10 text-center text-sm text-acero/60">
          No hay ventas que coincidan con el filtro.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-acero/10 bg-white shadow-sm">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead>
              <tr className="border-b border-acero/10 text-xs uppercase tracking-wide text-acero/40">
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Sucursal</th>
                <th className="px-4 py-3 font-medium">Vendedor</th>
                <th className="px-4 py-3 font-medium">Origen</th>
                <th className="px-4 py-3 font-medium">Pago</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((venta) => (
                <tr key={venta.id} className="border-b border-acero/5 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-acero">
                    {venta.codigo}
                  </td>
                  <td className="px-4 py-3 text-acero/70">
                    {formatearFechaHora(venta.creadaEn)}
                  </td>
                  <td className="px-4 py-3 text-acero/70">{venta.sucursal?.nombre ?? "—"}</td>
                  <td className="px-4 py-3 text-acero/70">{venta.vendedor?.nombre ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-arena px-2 py-0.5 text-[11px] font-medium text-acero/70">
                      {ORIGENES[venta.origen] ?? venta.origen}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-acero/70">
                    {METODOS[venta.metodoPago] ?? venta.metodoPago}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-acero">
                    Bs {aTexto(venta.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Paginacion
        className="mt-6"
        pagina={meta?.pagina ?? 1}
        totalPaginas={totalPaginas}
        hrefPagina={(pagina) => hrefCon({ pagina })}
      />
    </section>
  );
}
