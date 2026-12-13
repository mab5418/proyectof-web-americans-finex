import { formatearFechaHora } from "@/lib/fechas";
import { aTexto } from "@/lib/dinero";
import "./comprobante-print.css";

const ETIQUETAS_METODO = { EFECTIVO: "Efectivo", QR: "QR", OTRO: "Otro" };

// Comprobante interno (no fiscal). Conserva los snapshots históricos de nombre,
// SKU, precio y subtotal guardados al momento de la venta.
export function Comprobante({ venta }) {
  return (
    <article className="comprobante overflow-hidden rounded-2xl border border-acero/10 bg-white shadow-sm">
      <header className="bg-rojo px-6 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-semibold tracking-tight">AMERICANS FINEX</p>
            <p className="text-xs text-white/80">
              Herramientas y materiales de construcción
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.16em] text-white/80">
              Comprobante
            </p>
            <p className="font-mono text-sm font-semibold">{venta.codigo}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 px-6 py-5 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-acero/40">Fecha</p>
          <p className="font-medium">
            {formatearFechaHora(venta.pagadoYEntregadoEn ?? venta.creadaEn)}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-acero/40">Sucursal</p>
          <p className="font-medium">{venta.sucursal?.nombre ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-acero/40">Vendedor</p>
          <p className="font-medium">{venta.vendedor?.nombre ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-acero/40">Método de pago</p>
          <p className="font-medium">
            {ETIQUETAS_METODO[venta.metodoPago] ?? venta.metodoPago}
          </p>
        </div>
        {venta.clienteNombre ? (
          <div>
            <p className="text-xs uppercase tracking-wide text-acero/40">Cliente</p>
            <p className="font-medium">{venta.clienteNombre}</p>
          </div>
        ) : null}
        {venta.clienteTelefono ? (
          <div>
            <p className="text-xs uppercase tracking-wide text-acero/40">Teléfono</p>
            <p className="font-medium">{venta.clienteTelefono}</p>
          </div>
        ) : null}
      </div>

      <div className="px-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-acero/10 text-left text-xs uppercase tracking-wide text-acero/40">
              <th className="py-2 font-medium">Producto</th>
              <th className="py-2 text-center font-medium">Cant.</th>
              <th className="py-2 text-right font-medium">P. unit.</th>
              <th className="py-2 text-right font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {venta.items.map((item) => (
              <tr key={item.id} className="border-b border-acero/5">
                <td className="py-2 pr-2">
                  <span className="block font-medium text-acero">{item.productoNombre}</span>
                  {item.sku ? (
                    <span className="text-xs text-acero/45">SKU {item.sku}</span>
                  ) : null}
                  {item.tipoPrecio === "MAYOR" ? (
                    <span className="text-xs text-azul"> · precio mayorista</span>
                  ) : null}
                </td>
                <td className="py-2 text-center">{item.cantidad}</td>
                <td className="py-2 text-right">{aTexto(item.precioUnitario)}</td>
                <td className="py-2 text-right font-medium">{aTexto(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end px-6 py-4">
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-acero/40">Total</p>
          <p className="text-xl font-semibold text-acero">Bs {aTexto(venta.total)}</p>
        </div>
      </div>

      <footer className="bg-rojo px-6 py-3 text-center text-[11px] text-white/85">
        Comprobante interno de AMERICANS FINEX · No constituye factura fiscal · El Alto
        y Sucre, Bolivia
      </footer>
    </article>
  );
}
