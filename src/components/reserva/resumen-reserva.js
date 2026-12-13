import { aTexto } from "@/lib/dinero";

// Resumen de la reserva: líneas con el precio aplicado por cantidad y total.
export function ResumenReserva({ lineas = [], total, className = "" }) {
  return (
    <div className={`rounded-3xl border border-acero/10 bg-arena/30 p-6 ${className}`}>
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
        Resumen
      </h2>

      <dl className="mt-4 space-y-2 text-sm">
        {lineas.map((linea) => (
          <div key={linea.productoId} className="flex items-start justify-between gap-3">
            <dt className="min-w-0 text-acero/65">
              <span className="block truncate">{linea.nombre}</span>
              <span className="text-xs text-acero/45">
                {linea.cantidad} × Bs {aTexto(linea.precioUnitario)}
                {linea.tipoPrecio === "MAYOR" ? " (mayorista)" : ""}
              </span>
            </dt>
            <dd className="shrink-0 font-medium text-acero">Bs {aTexto(linea.subtotal)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex items-center justify-between border-t border-acero/10 pt-3 text-base font-semibold text-acero">
        <span>Total</span>
        <span>Bs {aTexto(total)}</span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-acero/50">
        Los precios se calculan por producto según la cantidad. El servidor valida el total y la
        disponibilidad al confirmar.
      </p>
    </div>
  );
}
