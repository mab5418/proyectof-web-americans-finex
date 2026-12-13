import { aTexto } from "@/lib/dinero";

const TARJETAS = [
  { clave: "totalVentas", etiqueta: "Ventas", formato: (valor) => String(valor), acento: "bg-azul" },
  { clave: "ingresosTotales", etiqueta: "Ingresos", formato: (valor) => `Bs ${aTexto(valor)}`, acento: "bg-verde" },
  { clave: "reservasPendientes", etiqueta: "Reservas pendientes", formato: (valor) => String(valor), acento: "bg-rojo" },
  { clave: "productosActivos", etiqueta: "Productos activos", formato: (valor) => String(valor), acento: "bg-acero" },
  { clave: "stockBajo", etiqueta: "Alertas de stock", formato: (valor) => String(valor), acento: "bg-arena" },
];

export function KpiCards({ kpis = {} }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {TARJETAS.map(({ clave, etiqueta, formato, acento }) => (
        <li
          key={clave}
          className="relative overflow-hidden rounded-3xl border border-acero/10 bg-white p-5 shadow-sm"
        >
          <span className={`absolute inset-x-0 top-0 h-1 ${acento}`} aria-hidden="true" />
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-acero/45">
            {etiqueta}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-acero">
            {formato(kpis[clave] ?? 0)}
          </p>
        </li>
      ))}
    </ul>
  );
}
