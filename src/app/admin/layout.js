import { Suspense } from "react";

import { CampanaNotificaciones } from "@/components/admin/campana-notificaciones";
import { BotonSalir } from "@/components/layout/boton-salir";
import { Logo } from "@/components/layout/logo";
import { NavegacionMovil } from "@/components/layout/navegacion-movil";
import { PanelNavegacion } from "@/components/layout/panel-navegacion";
import { SelectorTema } from "@/components/layout/selector-tema";
import { SidebarPlegable } from "@/components/layout/sidebar-plegable";
import { ControlSonido } from "@/components/ui/control-sonido";
import { IndicadorCarga } from "@/components/ui/indicador-carga";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import {
  contarNoLeidas,
  listarNotificaciones,
} from "@/server/services/notificaciones.service";

export const metadata = metadatosPagina({
  titulo: "Administración",
  ruta: "/admin",
  noindex: true,
});

const ENLACES_ADMIN = [
  { clave: "panel", etiqueta: "Panel", href: "/admin", exacto: true },
  { clave: "notificaciones", etiqueta: "Notificaciones", href: "/admin/notificaciones" },
  { clave: "productos", etiqueta: "Productos", href: "/admin/productos" },
  { clave: "inventario", etiqueta: "Inventario", href: "/admin/inventario" },
  { clave: "vendedores", etiqueta: "Vendedores", href: "/admin/vendedores" },
  { clave: "sucursales", etiqueta: "Sucursales", href: "/admin/sucursales" },
  { clave: "ventas", etiqueta: "Ventas", href: "/admin/ventas" },
  { clave: "historial", etiqueta: "Historial", href: "/admin/historial" },
];

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="fondo-corporativo grid min-h-dvh place-items-center">
          <IndicadorCarga etiqueta="Cargando panel" tamano="lg" />
        </div>
      }
    >
      <PanelAdmin>{children}</PanelAdmin>
    </Suspense>
  );
}

async function PanelAdmin({ children }) {
  // La sesión se lee en un componente dentro de <Suspense>; el resto del
  // segmento no bloquea el prerenderizado.
  const usuario = await requerirAdminEnPagina();

  const [notificaciones, noLeidas] = await Promise.all([
    listarNotificaciones({ usuarioId: usuario.id, limite: 6 }),
    contarNoLeidas(usuario.id),
  ]);

  return (
    <div className="fondo-corporativo flex min-h-dvh">
      <SidebarPlegable className="fondo-lateral shrink-0">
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
              enlaces={ENLACES_ADMIN}
              etiquetaNavegacion="Navegación de administración"
            />
          </div>

          <SelectorTema />

          <div className="border-t border-white/15 p-4" data-sidebar-footer>
            <p className="px-2 text-sm font-semibold text-white" data-sidebar-meta>{usuario.nombre}</p>
            <p className="px-2 text-xs text-white/65" data-sidebar-meta>{usuario.email}</p>
            <BotonSalir className="mt-3 lg:[&_button]:border-white/30 lg:[&_button]:text-white lg:[&_button]:hover:bg-rojo/20" />
          </div>
        </div>
      </SidebarPlegable>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-acero/10 bg-white/90 px-4 backdrop-blur sm:px-6 lg:border-white/15 lg:bg-transparent">
          <div className="flex items-center gap-3 lg:hidden">
            <NavegacionMovil
              modoBoton
              enlaces={ENLACES_ADMIN}
              etiquetaNavegacion="Navegación de administración"
              pie={
                <>
                  <p className="px-2 text-sm font-semibold text-acero">{usuario.nombre}</p>
                  <p className="px-2 text-xs text-acero/50">{usuario.email}</p>
                  <BotonSalir className="mt-3" />
                </>
              }
            />

            <Logo
              variante="compacto"
              titulo="AMERICANS FINEX"
              className="h-9 w-auto"
            />
          </div>

          <p className="hidden text-sm font-medium text-acero/60 lg:block lg:text-white/80">
            Panel de administración
          </p>

          <div className="flex items-center gap-2">
            <ControlSonido />
            <CampanaNotificaciones
              iniciales={notificaciones.data}
              noLeidasIniciales={noLeidas}
            />
            <span className="hidden text-sm text-acero/60 sm:inline lg:text-white/80">
              {usuario.nombre}
            </span>
          </div>
        </header>

        <main className="m-2 flex-1 rounded-3xl bg-arena p-4 sm:m-3 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
