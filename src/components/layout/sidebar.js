import { NEGOCIO } from "@/data/contenido-oficial";
import { Logo } from "./logo";
import { PanelNavegacion } from "./panel-navegacion";

// Sidebar fijo de escritorio. Las categorías llegan desde la base de datos
// (Server Component del layout del sitio).
export function Sidebar({ categorias = [] }) {
  return (
    <aside
      className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-acero/10 bg-white lg:flex"
      aria-label="Barra lateral de navegación"
    >
      <div className="flex h-20 shrink-0 items-center px-6">
        <Logo variante="completo" titulo="AMERICANS FINEX" className="h-10 w-auto" />
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
        <PanelNavegacion categorias={categorias} />
      </div>

      <div className="border-t border-acero/10 p-4">
        <a
          href={NEGOCIO.whatsappEnlace}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl bg-verde/10 px-4 py-3 text-sm font-medium text-verde transition-colors hover:bg-verde/15"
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
          <span>
            <span className="block text-xs font-normal text-acero/50">Atención directa</span>
            WhatsApp {NEGOCIO.telefono}
          </span>
        </a>
      </div>
    </aside>
  );
}
