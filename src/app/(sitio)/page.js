import { Suspense } from "react";

import { CategoriasFlip } from "@/components/landing/categorias-flip";
import { Hero } from "@/components/landing/hero";
import { NuestraEmpresa } from "@/components/landing/nuestra-empresa";
import { Sucursales } from "@/components/landing/sucursales";
import { TestimoniosCarrusel } from "@/components/landing/testimonios-carrusel";
import { LocalBusinessJsonLd } from "@/components/seo/local-business-json-ld";
import { SITIO, metadatosPagina } from "@/lib/seo";
import { listarCategoriasActivas } from "@/server/services/categorias.service";
import { listarSucursalesActivas } from "@/server/services/sucursales.service";

export const metadata = metadatosPagina({
  titulo: "Herramientas y materiales de construcción en Bolivia",
  descripcion: SITIO.descripcion,
  ruta: "/",
});

function EsqueletoCategorias() {
  return (
    <section className="contenedor py-16" aria-hidden="true">
      <div className="h-8 w-48 animate-pulse rounded-full bg-arena" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, indice) => (
          <div key={indice} className="h-44 animate-pulse rounded-3xl bg-arena/60" />
        ))}
      </div>
    </section>
  );
}

function EsqueletoSucursales() {
  return (
    <section className="contenedor py-16" aria-hidden="true">
      <div className="h-8 w-40 animate-pulse rounded-full bg-arena" />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, indice) => (
          <div key={indice} className="h-80 animate-pulse rounded-3xl bg-arena/60" />
        ))}
      </div>
    </section>
  );
}

export default function InicioPage() {
  return (
    <>
      <Hero />

      <Suspense fallback={<EsqueletoCategorias />}>
        <CategoriasConDatos />
      </Suspense>

      <NuestraEmpresa />
      <TestimoniosCarrusel />

      <Suspense fallback={<EsqueletoSucursales />}>
        <SucursalesConDatos />
      </Suspense>
    </>
  );
}

async function CategoriasConDatos() {
  const categorias = await listarCategoriasActivas();
  return <CategoriasFlip categorias={categorias} />;
}

async function SucursalesConDatos() {
  const sucursales = await listarSucursalesActivas();

  return (
    <>
      <Sucursales sucursales={sucursales} />
      <LocalBusinessJsonLd sucursales={sucursales} />
    </>
  );
}
