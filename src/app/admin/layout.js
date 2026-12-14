import { Suspense } from "react";

import { CampanaNotificaciones } from "@/components/admin/campana-notificaciones";
import { BotonSalir } from "@/components/layout/boton-salir";
import { Logo } from "@/components/layout/logo";
import { PanelNavegacion } from "@/components/layout/panel-navegacion";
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
        <div className="grid min-h-dvh place-items-center bg-arena/30">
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
    <div className="flex min-h-dvh bg-arena/20">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-acero/10 bg-white lg:flex">
        <div className="flex h-20 items-center px-6">
          <Logo titulo="AMERICANS FINEX" className="h-10 w-auto" />
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <PanelNavegacion
            enlaces={ENLACES_ADMIN}
            etiquetaNavegacion="Navegación de administración"
          />
        </div>

        <div className="border-t border-acero/10 p-4">
          <p className="px-2 text-sm font-semibold text-acero">{usuario.nombre}</p>
          <p className="px-2 text-xs text-acero/50">{usuario.email}</p>
          <BotonSalir className="mt-3" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-acero/10 bg-white/90 px-4 backdrop-blur sm:px-6">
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
                  enlaces={ENLACES_ADMIN}
                  conCurvas={false}
                  etiquetaNavegacion="Navegación de administración"
                />
                <div className="border-t border-acero/10 p-2">
                  <BotonSalir />
                </div>
              </div>
            </details>

            <Logo
              variante="compacto"
              titulo="AMERICANS FINEX"
              className="h-9 w-auto"
            />
          </div>

          <p className="hidden text-sm font-medium text-acero/60 lg:block">
            Panel de administración
          </p>

          <div className="flex items-center gap-2">
            <ControlSonido />
            <CampanaNotificaciones
              iniciales={notificaciones.data}
              noLeidasIniciales={noLeidas}
            />
            <span className="hidden text-sm text-acero/60 sm:inline">{usuario.nombre}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
