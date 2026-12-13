import dynamic from "next/dynamic";

import { KpiCards } from "./kpi-cards";

// Recharts se carga como módulo diferido con un fallback de la misma altura.
const GraficosDashboard = dynamic(
  () => import("./graficos-dashboard").then((modulo) => modulo.GraficosDashboard),
  {
    loading: () => (
      <div className="grid gap-4 xl:grid-cols-2" aria-hidden="true">
        <div className="h-80 animate-pulse rounded-3xl bg-arena/60" />
        <div className="h-80 animate-pulse rounded-3xl bg-arena/60" />
      </div>
    ),
  },
);

export function Dashboard({ datos }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">Panel</h1>
        <p className="mt-1 text-sm text-acero/60">Resumen de ventas, reservas y stock.</p>
      </header>

      <KpiCards kpis={datos.kpis} />
      <GraficosDashboard series={datos.series} />
    </div>
  );
}
