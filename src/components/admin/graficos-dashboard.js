"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORES = ["#1664b0", "#0f172a", "#d21624", "#16a34a", "#efe8de"];

function etiquetaDia(fecha) {
  const [, mes, dia] = String(fecha).split("-");
  return `${dia}/${mes}`;
}

function formatearBs(valor) {
  return `Bs ${Number(valor).toFixed(2)}`;
}

export function GraficosDashboard({ series }) {
  const ventas = series?.ventasPorDia ?? [];
  const top = series?.topProductos ?? [];
  const hayVentas = ventas.some((dia) => dia.cantidad > 0 || dia.total > 0);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <article className="rounded-3xl border border-acero/10 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-acero">Ventas de los últimos 7 días</h2>

        {hayVentas ? (
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ventas.map((dia) => ({ ...dia, dia: etiquetaDia(dia.fecha) }))}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#efe8de" vertical={false} />
                <XAxis
                  dataKey="dia"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="#64748b"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="#64748b"
                  tickFormatter={(valor) => `Bs ${valor}`}
                />
                <Tooltip
                  formatter={(valor, nombre) =>
                    nombre === "total" ? [formatearBs(valor), "Total"] : [valor, "Ventas"]
                  }
                  labelFormatter={(dia) => `Día ${dia}`}
                />
                <Bar dataKey="total" fill="#1664b0" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-4 rounded-2xl border border-dashed border-acero/15 bg-arena/30 px-4 py-10 text-center text-sm text-acero/50">
            Aún no hay ventas en los últimos 7 días.
          </p>
        )}
      </article>

      <article className="rounded-3xl border border-acero/10 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-acero">Productos más vendidos</h2>

        {top.length > 0 ? (
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#efe8de" horizontal={false} />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="#64748b"
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="productoNombre"
                  width={120}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="#64748b"
                />
                <Tooltip formatter={(valor) => [valor, "Unidades"]} />
                <Bar dataKey="cantidad" radius={[0, 8, 8, 0]} maxBarSize={28}>
                  {top.map((entrada, indice) => (
                    <Cell
                      key={entrada.productoNombre}
                      fill={COLORES[indice % COLORES.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-4 rounded-2xl border border-dashed border-acero/15 bg-arena/30 px-4 py-10 text-center text-sm text-acero/50">
            Aún no hay productos vendidos.
          </p>
        )}
      </article>
    </div>
  );
}
