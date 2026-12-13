import Image from "next/image";
import Link from "next/link";

import { aTexto } from "@/lib/dinero";

function MarcadorImagen() {
  return (
    <div className="flex h-full items-center justify-center bg-arena/60 text-azul/50" aria-hidden="true">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-12"
      >
        <path d="m21 7-13 13 14 14a2.5 2.5 0 0 0 3.5 0l9.5-9.5a2.5 2.5 0 0 0 0-3.5L21 7Z" />
        <circle cx="14" cy="13" r="2" />
      </svg>
    </div>
  );
}

// Tarjeta de producto del catálogo. `vista` solo cambia el precio mostrado:
// el precio real de la reserva se calcula por cantidad.
export function ProductoCard({ producto, vista = "menor" }) {
  const precio = vista === "mayor" ? producto.precioMayor : producto.precioMenor;
  const imagen = producto.imagenPrincipal;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-acero/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/productos/${producto.slug}`}
        aria-label={`Ver ${producto.nombre}`}
        className="relative block aspect-square overflow-hidden bg-arena/60"
      >
        {imagen ? (
          <Image
            src={imagen.secureUrl}
            alt={imagen.textoAlternativo || producto.nombre}
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <MarcadorImagen />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-5">
        {producto.categoria ? (
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-azul">
            {producto.categoria.nombre}
          </span>
        ) : null}

        <h3 className="text-sm font-semibold leading-snug text-acero">
          <Link href={`/productos/${producto.slug}`} className="transition-colors hover:text-azul">
            {producto.nombre}
          </Link>
        </h3>

        <p className="mt-auto pt-3 text-lg font-semibold text-acero">Bs {aTexto(precio)}</p>
        {vista === "mayor" ? (
          <p className="text-xs text-acero/50">
            Precio por mayor desde {producto.cantidadMinimaMayor} unidades
          </p>
        ) : null}
      </div>
    </article>
  );
}
