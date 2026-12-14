"use client";

import Image from "next/image";
import Link from "next/link";

import { Boton } from "@/components/ui/boton";
import { aTexto } from "@/lib/dinero";
import { useReserva } from "./reserva-provider";
import { ResumenReserva } from "./resumen-reserva";

// Paso 1: revisión del carrito con controles de cantidad.
export function PasoCarrito({ onContinuar }) {
  const { items, total, cambiarCantidad, quitar, vaciar } = useReserva();

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="space-y-3">
        {items.map((item) => (
          <article
            key={item.productoId}
            className="flex gap-4 rounded-2xl border border-acero/10 bg-white p-4"
          >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-arena/60">
              {item.imagen ? (
                <Image src={item.imagen} alt="" fill sizes="80px" className="object-cover" />
              ) : (
                <div
                  className="flex h-full items-center justify-center text-azul/40"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-8"
                  >
                    <path d="m21 7-13 13 14 14a2.5 2.5 0 0 0 3.5 0l9.5-9.5a2.5 2.5 0 0 0 0-3.5L21 7Z" />
                    <circle cx="14" cy="13" r="2" />
                  </svg>
                </div>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <Link
                href={`/productos/${item.slug}`}
                className="truncate text-sm font-semibold text-acero transition-colors hover:text-azul"
              >
                {item.nombre}
              </Link>
              <p className="text-xs text-acero/55">
                Bs {aTexto(item.precioUnitario)} c/u
                {item.stockMaximo ? ` · hasta ${item.stockMaximo} disponibles` : ""}
              </p>

              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <div className="inline-flex h-9 items-center rounded-full border border-acero/15 bg-white">
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
                    disabled={item.cantidad <= 1}
                    aria-label={`Quitar una unidad de ${item.nombre}`}
                    className="grid h-full w-9 place-items-center rounded-l-full text-acero transition-colors hover:bg-arena/60 disabled:opacity-30"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={item.stockMaximo ?? 999}
                    inputMode="numeric"
                    value={item.cantidad}
                    onChange={(evento) => cambiarCantidad(item.productoId, evento.target.value)}
                    aria-label={`Cantidad de ${item.nombre}`}
                    className="h-full w-12 border-x border-acero/10 bg-transparent text-center text-sm text-acero outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
                    disabled={item.stockMaximo ? item.cantidad >= item.stockMaximo : false}
                    aria-label={`Añadir una unidad de ${item.nombre}`}
                    className="grid h-full w-9 place-items-center rounded-r-full text-acero transition-colors hover:bg-arena/60 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>

                <span className="text-sm font-semibold text-acero">
                  Bs {aTexto(item.subtotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => quitar(item.productoId)}
              aria-label={`Quitar ${item.nombre} de la reserva`}
              className="grid size-8 shrink-0 place-items-center self-start rounded-full text-acero/40 transition-colors hover:bg-rojo/10 hover:text-rojo"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="size-4"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </article>
        ))}

        <button
          type="button"
          onClick={vaciar}
          className="text-xs font-medium text-rojo transition-colors hover:text-rojo/70"
        >
          Vaciar reserva
        </button>
      </div>

      <aside>
        <ResumenReserva lineas={items} total={total} />
        <Boton onClick={onContinuar} className="mt-4 w-full">
          Continuar
        </Boton>
      </aside>
    </div>
  );
}
