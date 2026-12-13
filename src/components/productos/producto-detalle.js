"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useReserva } from "@/components/reserva/reserva-provider";
import { Boton } from "@/components/ui/boton";
import { aTexto } from "@/lib/dinero";
import { precioAplicable } from "@/lib/precios";
import { enlaceWhatsApp } from "@/lib/whatsapp";

function MarcadorImagen() {
  return (
    <div className="flex h-full items-center justify-center text-azul/40" aria-hidden="true">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-20"
      >
        <path d="m21 7-13 13 14 14a2.5 2.5 0 0 0 3.5 0l9.5-9.5a2.5 2.5 0 0 0 0-3.5L21 7Z" />
        <circle cx="14" cy="13" r="2" />
      </svg>
    </div>
  );
}

export function ProductoDetalle({ producto }) {
  const [cantidad, setCantidad] = useState(1);
  const [imagenActiva, setImagenActiva] = useState(0);
  const [agregado, setAgregado] = useState(false);
  const { agregar } = useReserva();

  const imagenes = producto.imagenes ?? [];
  const imagen = imagenes[imagenActiva] ?? producto.imagenPrincipal;

  // Cálculo de visualización. El servidor vuelve a calcularlo al reservar.
  const { tipoPrecio, precioUnitario } = precioAplicable({
    cantidad,
    precioMenor: producto.precioMenor,
    precioMayor: producto.precioMayor,
    cantidadMinimaMayor: producto.cantidadMinimaMayor,
  });

  const inventarios = producto.inventarios ?? [];
  const disponible = inventarios.some((inventario) => inventario.stockDisponible > 0);

  function cambiarCantidad(valor) {
    const siguiente = Math.trunc(Number(valor));
    setCantidad(
      Math.min(999, Math.max(1, Number.isFinite(siguiente) && siguiente > 0 ? siguiente : 1)),
    );
    setAgregado(false);
  }

  function alAgregar() {
    agregar({
      productoId: producto.id,
      slug: producto.slug,
      nombre: producto.nombre,
      sku: producto.sku,
      precioMenor: producto.precioMenor,
      precioMayor: producto.precioMayor,
      cantidadMinimaMayor: producto.cantidadMinimaMayor,
      unidadMedida: producto.unidadMedida,
      imagen: producto.imagenPrincipal?.secureUrl ?? null,
      cantidad,
    });
    setAgregado(true);
  }

  const consulta = enlaceWhatsApp(
    `Hola AMERICANS FINEX, quiero consultar por el producto ${producto.nombre}${
      producto.sku ? ` (SKU ${producto.sku})` : ""
    }.`,
  );

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-acero/10 bg-arena/60">
          {imagen ? (
            <Image
              src={imagen.secureUrl}
              alt={imagen.textoAlternativo || producto.nombre}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 92vw"
              className="object-cover"
            />
          ) : (
            <MarcadorImagen />
          )}
        </div>

        {imagenes.length > 1 ? (
          <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {imagenes.map((candidata, indice) => (
              <li key={candidata.id}>
                <button
                  type="button"
                  onClick={() => setImagenActiva(indice)}
                  aria-label={`Ver imagen ${indice + 1} de ${producto.nombre}`}
                  aria-pressed={indice === imagenActiva}
                  className={`relative size-16 overflow-hidden rounded-2xl border-2 transition-colors ${
                    indice === imagenActiva ? "border-azul" : "border-transparent"
                  }`}
                >
                  <Image
                    src={candidata.secureUrl}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div>
        <nav aria-label="Ruta de navegación" className="text-xs text-acero/50">
          <Link href="/productos" className="transition-colors hover:text-azul">
            Productos
          </Link>
          {producto.categoria ? (
            <>
              <span aria-hidden="true"> / </span>
              <Link
                href={`/productos?categoria=${producto.categoria.slug}`}
                className="transition-colors hover:text-azul"
              >
                {producto.categoria.nombre}
              </Link>
            </>
          ) : null}
        </nav>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-acero sm:text-4xl">
          {producto.nombre}
        </h1>
        {producto.sku ? (
          <p className="mt-1 text-xs text-acero/50">SKU: {producto.sku}</p>
        ) : null}

        <div className="mt-6 rounded-3xl border border-acero/10 bg-arena/30 p-5">
          <p className="text-3xl font-semibold text-acero">Bs {aTexto(precioUnitario)}</p>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white px-2.5 py-1 font-medium text-azul">
              {tipoPrecio === "MAYOR" ? "Precio por mayor" : "Precio por menor"}
            </span>
            {cantidad < producto.cantidadMinimaMayor ? (
              <span className="text-acero/55">
                Desde {producto.cantidadMinimaMayor} unidades: Bs {aTexto(producto.precioMayor)}
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-full border border-acero/15 bg-white">
              <button
                type="button"
                onClick={() => cambiarCantidad(cantidad - 1)}
                disabled={cantidad <= 1}
                aria-label="Quitar una unidad"
                className="grid h-full w-10 place-items-center rounded-l-full text-lg text-acero transition-colors hover:bg-arena/60 disabled:opacity-30"
              >
                −
              </button>
              <input
                type="number"
                min="1"
                max="999"
                inputMode="numeric"
                value={cantidad}
                onChange={(evento) => cambiarCantidad(evento.target.value)}
                aria-label="Cantidad"
                className="h-full w-12 border-x border-acero/10 bg-transparent text-center text-sm text-acero outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                onClick={() => cambiarCantidad(cantidad + 1)}
                aria-label="Añadir una unidad"
                className="grid h-full w-10 place-items-center rounded-r-full text-lg text-acero transition-colors hover:bg-arena/60"
              >
                +
              </button>
            </div>

            <Boton onClick={alAgregar} disabled={!disponible}>
              Agregar a mi reserva
            </Boton>
          </div>

          {agregado ? (
            <p role="status" className="mt-3 text-sm font-medium text-verde">
              Agregado a tu reserva.{" "}
              <Link href="/reserva" className="underline">
                Ver mi reserva
              </Link>
            </p>
          ) : null}

          {inventarios.length > 0 ? (
            <div className="mt-4 space-y-1 text-xs text-acero/60">
              {inventarios.map((inventario) => (
                <p key={inventario.id} className="flex items-center gap-2">
                  <span
                    className={`size-1.5 rounded-full ${
                      inventario.stockDisponible > 0 ? "bg-verde" : "bg-rojo/60"
                    }`}
                    aria-hidden="true"
                  />
                  {inventario.sucursal?.nombre ?? "Sucursal"}:{" "}
                  {inventario.stockDisponible > 0 ? "disponible" : "sin stock"}
                </p>
              ))}
            </div>
          ) : null}
        </div>

        {producto.descripcion ? (
          <div className="mt-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
              Descripción
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-acero/70">{producto.descripcion}</p>
          </div>
        ) : null}

        <a
          href={consulta}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-verde transition-colors hover:text-verde/80 hover:underline"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
            aria-hidden="true"
          >
            <path d="M21 11.5a8 8 0 0 1-8 8H4l2.3-3.1A8 8 0 1 1 21 11.5Z" />
            <path d="M9 8.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4.2 4.2 0 0 1-1.8-1.8l.8-1-1-2L9 8.5Z" />
          </svg>
          Consultar por WhatsApp
        </a>
      </div>
    </div>
  );
}
