import Link from "next/link";

// Paginación de listas. `hrefPagina` construye la URL de cada página.
const CLASE_ENLACE =
  "inline-flex h-10 items-center rounded-full border border-acero/15 px-4 text-sm font-medium text-acero transition-colors hover:border-azul hover:text-azul";

export function Paginacion({ pagina, totalPaginas, hrefPagina, className = "" }) {
  if (totalPaginas <= 1) return null;

  const anterior = Math.max(1, pagina - 1);
  const siguiente = Math.min(totalPaginas, pagina + 1);

  return (
    <nav aria-label="Paginación" className={`flex items-center justify-between gap-4 ${className}`}>
      {pagina > 1 ? (
        <Link href={hrefPagina(anterior)} className={CLASE_ENLACE} rel="prev">
          Anterior
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${CLASE_ENLACE} pointer-events-none opacity-40`}
        >
          Anterior
        </span>
      )}

      <span className="text-sm text-acero/60">
        Página {pagina} de {totalPaginas}
      </span>

      {pagina < totalPaginas ? (
        <Link href={hrefPagina(siguiente)} className={CLASE_ENLACE} rel="next">
          Siguiente
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${CLASE_ENLACE} pointer-events-none opacity-40`}
        >
          Siguiente
        </span>
      )}
    </nav>
  );
}
