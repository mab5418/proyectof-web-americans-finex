import Link from "next/link";

// Grupo de chips de filtro. Cada opción trae su href ya construido para que el
// componente no conozca la lógica de la URL.
export function FiltroCategorias({ etiqueta = "Categorías", opciones = [], className = "" }) {
  return (
    <div className={className}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-acero/40">
        {etiqueta}
      </p>

      <ul className="mt-2 flex flex-wrap gap-2">
        {opciones.map((opcion) => (
          <li key={opcion.clave}>
            <Link
              href={opcion.href}
              aria-current={opcion.activa ? "true" : undefined}
              className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                opcion.activa
                  ? "border-azul bg-azul text-white"
                  : "border-acero/15 bg-white text-acero/70 hover:border-azul/40 hover:text-azul"
              }`}
            >
              {opcion.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
