import { Suspense } from "react";

import { BotonSalir } from "@/components/layout/boton-salir";
import { Logo } from "@/components/layout/logo";
import { NavegacionMovil } from "@/components/layout/navegacion-movil";
import { PanelNavegacion } from "@/components/layout/panel-navegacion";
import { SelectorTema } from "@/components/layout/selector-tema";
import { SidebarPlegable } from "@/components/layout/sidebar-plegable";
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
        <div className="fondo-corporativo grid min-h-dvh place-items-center">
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
    <div className="fondo-corporativo flex min-h-dvh">
      <SidebarPlegable className="fondo-lateral shrink-0 print:hidden">
        <div className="fondo-lateral flex h-full w-72 flex-col" data-sidebar-body>
          <div className="flex h-20 items-center px-6" data-sidebar-brand>
            <span data-sidebar-brand-full>
              <Logo tono="claro" titulo="AMERICANS FINEX" className="h-10 w-auto" />
            </span>
            <span data-sidebar-brand-compact>
              <Logo variante="compacto" tono="claro" className="h-10 w-auto" />
            </span>
          </div>

          <div className="scrollbar-sidebar flex-1 overflow-y-auto overscroll-contain">
            <PanelNavegacion
              enlaces={ENLACES_VENDEDOR}
              etiquetaNavegacion="Navegación de vendedor"
            />
          </div>

          <SelectorTema />

          <div className="border-t border-white/15 p-4" data-sidebar-footer>
            <p className="px-2 text-sm font-semibold text-white" data-sidebar-meta>{usuario.nombre}</p>
            <p className="px-2 text-xs text-white/65" data-sidebar-meta>
              {sucursal ? `Sucursal ${sucursal.nombre}` : "Sin sucursal asignada"}
            </p>
            <BotonSalir className="mt-3 lg:[&_button]:border-white/30 lg:[&_button]:text-white lg:[&_button]:hover:bg-rojo/20" />
          </div>
        </div>
      </SidebarPlegable>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-acero/10 bg-white/90 px-4 backdrop-blur print:hidden sm:px-6 lg:border-white/15 lg:bg-transparent">
          <div className="flex items-center gap-3 lg:hidden">
            <NavegacionMovil
              modoBoton
              enlaces={ENLACES_VENDEDOR}
              etiquetaNavegacion="Navegación de vendedor"
              pie={
                <>
                  <p className="px-2 text-sm font-semibold text-acero">{usuario.nombre}</p>
                  <p className="px-2 text-xs text-acero/50">
                    {sucursal ? `Sucursal ${sucursal.nombre}` : "Sin sucursal asignada"}
                  </p>
                  <BotonSalir className="mt-3" />
                </>
              }
            />

            <Logo variante="compacto" titulo="AMERICANS FINEX" className="h-9 w-auto" />
          </div>

          <p className="hidden text-sm font-medium text-acero/60 lg:block lg:text-white/80">
            {sucursal ? `Sucursal ${sucursal.nombre}` : "Panel de vendedor"}
          </p>

          <span className="text-sm text-acero/60 lg:text-white/80">{usuario.nombre}</span>
          <ControlSonido />
        </header>

        <main className="m-2 flex-1 rounded-3xl bg-arena p-4 print:m-0 print:rounded-none print:bg-white print:p-0 sm:m-3 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
