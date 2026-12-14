"use client";

import Image from "next/image";
import { useRef } from "react";

import { EstadoVacio } from "@/components/ui/estado-vacio";
import { TESTIMONIOS } from "@/data/testimonios";

function Estrella({ className = "size-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    </svg>
  );
}

function iniciales(nombre = "") {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join("");
}

function FotoCliente({ testimonio }) {
  if (testimonio.foto) {
    return (
      <Image
        src={testimonio.foto}
        alt={`Foto de ${testimonio.nombre}`}
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-10 shrink-0 place-items-center rounded-full bg-arena text-sm font-semibold text-azul"
    >
      {iniciales(testimonio.nombre)}
    </span>
  );
}

// Carrusel horizontal con scroll-snap nativo y controles accesibles.
export function TestimoniosCarrusel({ testimonios = TESTIMONIOS }) {
  const pistaRef = useRef(null);

  function desplazar(direccion) {
    const pista = pistaRef.current;
    if (!pista) return;
    pista.scrollBy({ left: direccion * pista.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <section className="contenedor py-16" aria-labelledby="testimonios-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="testimonios-titulo"
          className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
        >
          Testimonios
        </h2>

        {testimonios.length > 0 ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => desplazar(-1)}
              aria-label="Testimonios anteriores"
              className="grid size-10 place-items-center rounded-full border border-acero/15 bg-white text-acero transition-colors hover:border-azul hover:text-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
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
                <path d="m15 5-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => desplazar(1)}
              aria-label="Testimonios siguientes"
              className="grid size-10 place-items-center rounded-full border border-acero/15 bg-white text-acero transition-colors hover:border-azul hover:text-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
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
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>

      {testimonios.length === 0 ? (
        <EstadoVacio
          className="mt-8"
          titulo="Pronto publicaremos reseñas verificadas"
          descripcion="Estamos recopilando la experiencia de nuestros clientes para compartirla aquí."
          icono={
            <span className="grid size-12 place-items-center rounded-full bg-arena text-azul">
              <Estrella />
            </span>
          }
        />
      ) : (
        <ul
          ref={pistaRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
          aria-label="Testimonios de clientes"
        >
          {testimonios.map((testimonio) => (
            <li
              key={testimonio.id}
              className="flex w-[85%] shrink-0 snap-start flex-col rounded-3xl border border-acero/10 bg-white p-6 shadow-sm sm:w-[45%] lg:w-[32%]"
            >
              <div className="flex gap-0.5 text-azul" aria-hidden="true">
                {Array.from(
                  { length: Math.max(0, Math.min(5, testimonio.calificacion ?? 0)) },
                  (_, indice) => (
                    <Estrella key={indice} className="size-4" />
                  ),
                )}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-acero/75">
                “{testimonio.texto}”
              </p>
              <div className="mt-5 flex items-center gap-3">
                <FotoCliente testimonio={testimonio} />
                <span>
                  <span className="block text-sm font-semibold text-acero">
                    {testimonio.nombre}
                  </span>
                  {testimonio.ciudad ? (
                    <span className="block text-xs text-acero/55">{testimonio.ciudad}</span>
                  ) : null}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
