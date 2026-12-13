import { Suspense } from "react";

import { Catalogo } from "@/components/productos/catalogo";
import { metadatosPagina } from "@/lib/seo";
import { listarCategoriasActivas } from "@/server/services/categorias.service";
import { listarProductos } from "@/server/services/productos.service";
import { listarSucursalesActivas } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({ titulo: "Productos", ruta: "/productos" });

function texto(valor) {
  return typeof valor === "string" && valor.trim() ? valor.trim() : undefined;
}

function EsqueletoCatalogo() {
  return (
    <section className="contenedor py-10 sm:py-14" aria-hidden="true">
      <div className="h-10 w-52 animate-pulse rounded-full bg-arena" />
      <div className="mt-6 h-11 w-full animate-pulse rounded-full bg-arena/60" />
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, indice) => (
          <div key={indice} className="h-80 animate-pulse rounded-3xl bg-arena/60" />
        ))}
      </div>
    </section>
  );
}

export default function ProductosPage({ searchParams }) {
  return (
    <Suspense fallback={<EsqueletoCatalogo />}>
      <CatalogoConDatos searchParams={searchParams} />
    </Suspense>
  );
}

async function CatalogoConDatos({ searchParams }) {
  const parametros = (await searchParams) ?? {};

  const filtros = {
    q: texto(parametros.q),
    categoria: texto(parametros.categoria),
    sucursal: texto(parametros.sucursal),
    vista: parametros.vista === "mayor" ? "mayor" : "menor",
    pagina: Math.max(1, Number(parametros.pagina) || 1),
  };

  const [resultado, categorias, sucursales] = await Promise.all([
    listarProductos({
      q: filtros.q,
      categoria: filtros.categoria,
      sucursal: filtros.sucursal,
      pagina: filtros.pagina,
      limite: 12,
    }),
    listarCategoriasActivas(),
    listarSucursalesActivas(),
  ]);

  return (
    <Catalogo
      productos={resultado.data}
      meta={resultado.meta}
      categorias={categorias}
      sucursales={sucursales}
      filtros={filtros}
    />
  );
}
