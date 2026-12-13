import Link from "next/link";

import { CategoriaCard } from "./categoria-card";

export function CategoriasFlip({ categorias = [] }) {
  return (
    <section className="contenedor py-16" aria-labelledby="categorias-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="categorias-titulo"
          className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
        >
          Categorías
        </h2>
        <Link
          href="/productos"
          className="text-sm font-medium text-azul transition-colors hover:text-acero"
        >
          Ver todo el catálogo
        </Link>
      </div>

      {categorias.length > 0 ? (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categorias.map((categoria, indice) => (
            <li key={categoria.id ?? categoria.slug}>
              <CategoriaCard categoria={categoria} indice={indice} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-8 text-center text-sm text-acero/60">
          Estamos preparando el catálogo por categorías.
        </p>
      )}
    </section>
  );
}
