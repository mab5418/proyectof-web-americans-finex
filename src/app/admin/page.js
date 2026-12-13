import { Suspense } from "react";
import { io } from "next/cache";

import { Dashboard } from "@/components/admin/dashboard";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { obtenerDashboard } from "@/server/services/dashboard.service";

export const metadata = metadatosPagina({ titulo: "Panel", ruta: "/admin", noindex: true });

export default function AdminPage() {
  return (
    <Suspense fallback={<EsqueletoPanel />}>
      <DashboardConDatos />
    </Suspense>
  );
}

function EsqueletoPanel() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="h-9 w-40 animate-pulse rounded-full bg-arena" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, indice) => (
          <div key={indice} className="h-28 animate-pulse rounded-3xl bg-arena/60" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-3xl bg-arena/60" />
        <div className="h-80 animate-pulse rounded-3xl bg-arena/60" />
      </div>
    </div>
  );
}

async function DashboardConDatos() {
  await requerirAdminEnPagina();
  // io() excluye del prerender el código que usa la hora actual (Date.now).
  await io();
  const datos = await obtenerDashboard();
  return <Dashboard datos={datos} />;
}
