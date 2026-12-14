import { Suspense } from "react";
import { notFound } from "next/navigation";

import { ProductoDetalle } from "@/components/productos/producto-detalle";
import { SITIO, metadatosPagina } from "@/lib/seo";
import { ErrorApi } from "@/server/api/errores";
import { obtenerProductoPorSlug } from "@/server/services/productos.service";

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const producto = await obtenerProductoPorSlug(slug);
    const base = metadatosPagina({
      titulo: producto.nombre,
      descripcion: producto.descripcion ?? SITIO.descripcion,
      ruta: `/productos/${producto.slug}`,
    });

    if (producto.imagenPrincipal?.secureUrl) {
      return {
        ...base,
        openGraph: {
          ...base.openGraph,
          images: [
            {
              url: producto.imagenPrincipal.secureUrl,
              alt: producto.imagenPrincipal.textoAlternativo ?? producto.nombre,
            },
          ],
        },
      };
    }

    return base;
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) {
      return metadatosPagina({
        titulo: "Producto no encontrado",
        ruta: `/productos/${slug}`,
        noindex: true,
      });
    }
    throw error;
  }
}

function EsqueletoDetalle() {
  return (
    <div className="grid gap-10 lg:grid-cols-2" aria-hidden="true">
      <div className="aspect-square animate-pulse rounded-3xl bg-arena/60" />
      <div className="space-y-4">
        <div className="h-8 w-3/4 animate-pulse rounded-full bg-arena" />
        <div className="h-4 w-1/3 animate-pulse rounded-full bg-arena/60" />
        <div className="h-40 animate-pulse rounded-3xl bg-arena/60" />
      </div>
    </div>
  );
}

export default function ProductoPage({ params, searchParams }) {
  return (
    <div className="contenedor py-10 sm:py-14">
      <Suspense fallback={<EsqueletoDetalle />}>
        <DetalleConDatos params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function DetalleConDatos({ params, searchParams }) {
  const { slug } = await params;
  const parametros = searchParams ? ((await searchParams) ?? {}) : {};
  const sucursalConsulta =
    typeof parametros.sucursal === "string" && parametros.sucursal.trim()
      ? parametros.sucursal.trim()
      : undefined;

  let producto;
  try {
    producto = await obtenerProductoPorSlug(slug);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) notFound();
    throw error;
  }

  return <ProductoDetalle producto={producto} sucursalConsulta={sucursalConsulta} />;
}
