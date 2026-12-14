import { Suspense } from "react";

import { BotonSalir } from "@/components/layout/boton-salir";
import { Logo } from "@/components/layout/logo";
import { PanelNavegacion } from "@/components/layout/panel-navegacion";
import { ControlSonido } from "@/components/ui/control-sonido";
import { IndicadorCarga } from "@/components/ui/indicador-carga";
import { metadatosPagina } from "@/lib/seo";
import { requerirVendedorEnPagina } from "@/server/auth/permisos";
import { obtenerSucursalPorId } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Vendedor",
  ruta: "/vendedor",
  noindex: true,
});

const ENLACES_VENDEDOR = [
  { clave: "bandeja", etiqueta: "Reservas", href: "/vendedor", exacto: true },
  { clave: "mostrador", etiqueta: "Venta de mostrador", href: "/vendedor/venta-mostrador" },
];

export default function VendedorLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-arena/30">
          <IndicadorCarga etiqueta="Cargando panel" tamano="lg" />
        </div>
      }
    >
      <PanelVendedor>{children}</PanelVendedor>
    </Suspense>
  );
}

async function PanelVendedor({ children }) {
  const usuario = await requerirVendedorEnPagina();

  const sucursal = usuario.sucursalId
    ? await obtenerSucursalPorId(usuario.sucursalId)
    : null;

  return (
    <div className="flex min-h-dvh bg-arena/20">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-acero/10 bg-white print:hidden lg:flex">
        <div className="flex h-20 items-center px-6">
          <Logo titulo="AMERICANS FINEX" className="h-10 w-auto" />
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <PanelNavegacion
            enlaces={ENLACES_VENDEDOR}
            etiquetaNavegacion="Navegación de vendedor"
          />
        </div>

        <div className="border-t border-acero/10 p-4">
          <p className="px-2 text-sm font-semibold text-acero">{usuario.nombre}</p>
          <p className="px-2 text-xs text-acero/50">
            {sucursal ? `Sucursal ${sucursal.nombre}` : "Sin sucursal asignada"}
          </p>
          <BotonSalir className="mt-3" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-acero/10 bg-white/90 px-4 backdrop-blur print:hidden sm:px-6">
          <div className="flex items-center gap-3 lg:hidden">
            <details className="group relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-acero/15 px-4 text-sm font-medium text-acero transition-colors hover:border-azul hover:text-azul [&::-webkit-details-marker]:hidden">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
                Menú
              </summary>

              <div className="absolute left-0 top-12 z-50 w-72 rounded-2xl border border-acero/10 bg-white p-2 shadow-xl">
                <PanelNavegacion
                  enlaces={ENLACES_VENDEDOR}
                  conCurvas={false}
                  etiquetaNavegacion="Navegación de vendedor"
                />
                <div className="border-t border-acero/10 p-2">
                  <BotonSalir />
                </div>
              </div>
            </details>

            <Logo variante="compacto" titulo="AMERICANS FINEX" className="h-9 w-auto" />
          </div>

          <p className="hidden text-sm font-medium text-acero/60 lg:block">
            {sucursal ? `Sucursal ${sucursal.nombre}` : "Panel de vendedor"}
          </p>

          <span className="text-sm text-acero/60">{usuario.nombre}</span>
          <ControlSonido />
        </header>

        <main className="flex-1 p-4 print:p-0 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
