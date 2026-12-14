import { NEGOCIO } from "@/data/contenido-oficial";
import { Logo } from "./logo";
import { PanelNavegacion } from "./panel-navegacion";
import { SidebarPlegable } from "./sidebar-plegable";
import { SelectorTema } from "./selector-tema";

// Sidebar fijo de escritorio. Las categorías llegan desde la base de datos
// (Server Component del layout del sitio).
export function Sidebar({ categorias = [] }) {
  return (
    <SidebarPlegable className="fondo-lateral shrink-0">
      <div className="fondo-lateral flex h-full w-72 flex-col" data-sidebar-body>
        <div className="flex h-20 shrink-0 items-center px-6" data-sidebar-brand>
          <span data-sidebar-brand-full>
            <Logo variante="completo" tono="claro" titulo="AMERICANS FINEX" className="h-10 w-auto" />
          </span>
          <span data-sidebar-brand-compact>
            <Logo variante="compacto" tono="claro" className="h-10 w-auto" />
          </span>
        </div>

        <div className="scrollbar-sidebar flex-1 overflow-y-auto overscroll-contain pb-6">
          <PanelNavegacion categorias={categorias} />
        </div>

        <SelectorTema />

        <div className="border-t border-white/15 p-4" data-sidebar-footer>
          <a
            href={NEGOCIO.whatsappEnlace}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-full bg-verde px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-verde/90"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 shrink-0"
              aria-hidden="true"
            >
              <path d="M21 11.5a8 8 0 0 1-8 8H4l2.3-3.1A8 8 0 1 1 21 11.5Z" />
              <path d="M9 8.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4.2 4.2 0 0 1-1.8-1.8l.8-1-1-2L9 8.5Z" />
            </svg>
            <span data-sidebar-label>
              <span className="block text-xs font-normal text-white/80">Atención directa</span>
              WhatsApp {NEGOCIO.telefono}
            </span>
          </a>
        </div>
      </div>
    </SidebarPlegable>
  );
}
