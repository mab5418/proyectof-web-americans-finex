import { Boton } from "@/components/ui/boton";

// Formulario GET: la búsqueda queda reflejada en la URL y funciona sin JS.
// Los filtros activos viajan como campos ocultos para no perderse.
export function BuscadorProductos({ valor = "", filtros = {} }) {
  return (
    <form
      action="/productos"
      method="get"
      role="search"
      className="flex w-full flex-col gap-2 sm:flex-row sm:items-center"
    >
      {filtros.categoria ? <input type="hidden" name="categoria" value={filtros.categoria} /> : null}
      {filtros.sucursal ? <input type="hidden" name="sucursal" value={filtros.sucursal} /> : null}
      {filtros.vista === "mayor" ? <input type="hidden" name="vista" value="mayor" /> : null}

      <div className="flex h-11 flex-1 items-center gap-2 rounded-full border border-acero/15 bg-white px-4 transition-colors focus-within:border-azul focus-within:ring-2 focus-within:ring-azul/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="size-4 shrink-0 text-acero/40"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <label htmlFor="catalogo-busqueda" className="sr-only">
          Buscar productos
        </label>
        <input
          id="catalogo-busqueda"
          name="q"
          type="search"
          defaultValue={valor}
          placeholder="Buscar por nombre, SKU o descripción"
          className="min-w-0 flex-1 bg-transparent text-sm text-acero outline-none placeholder:text-acero/40"
        />
      </div>

      <Boton type="submit">Buscar</Boton>
    </form>
  );
}
