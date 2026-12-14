"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { EstadoVacio } from "@/components/ui/estado-vacio";
import { TESTIMONIOS } from "@/data/testimonios";

const VELOCIDAD_AUTOMATICA = 34;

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

function GrupoTestimonios({ testimonios, duplicado = false, referencia }) {
  return (
    <ul
      ref={referencia}
      aria-hidden={duplicado || undefined}
      aria-label={duplicado ? undefined : "Testimonios de clientes"}
      className="flex shrink-0 gap-5"
    >
      {testimonios.map((testimonio) => (
        <li
          key={`${duplicado ? "copia-" : ""}${testimonio.id}`}
          className="flex w-[85cqw] max-w-[28rem] shrink-0 flex-col rounded-3xl border border-acero/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:w-[45cqw] lg:w-[32cqw]"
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
              <span className="block text-sm font-semibold text-acero">{testimonio.nombre}</span>
              {testimonio.ciudad ? (
                <span className="block text-xs text-acero/55">{testimonio.ciudad}</span>
              ) : null}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

// Carrusel continuo con pausa durante hover, foco e interacción táctil.
export function TestimoniosCarrusel({ testimonios = TESTIMONIOS }) {
  const pistaRef = useRef(null);
  const grupoCopiaRef = useRef(null);
  const pausasRef = useRef(new Set());
  const [pausado, setPausado] = useState(false);
  const [movimientoReducido, setMovimientoReducido] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  function cambiarPausa(motivo, activa) {
    if (activa) pausasRef.current.add(motivo);
    else pausasRef.current.delete(motivo);
    setPausado(pausasRef.current.size > 0);
  }

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualizarPreferencia = (evento) => setMovimientoReducido(evento.matches);

    if (consulta.addEventListener) consulta.addEventListener("change", actualizarPreferencia);
    else consulta.addListener(actualizarPreferencia);

    return () => {
      if (consulta.removeEventListener) {
        consulta.removeEventListener("change", actualizarPreferencia);
      } else {
        consulta.removeListener(actualizarPreferencia);
      }
    };
  }, []);

  useEffect(() => {
    function finalizarInteraccion() {
      pausasRef.current.delete("interaccion");
      setPausado(pausasRef.current.size > 0);
    }

    window.addEventListener("pointerup", finalizarInteraccion);
    window.addEventListener("pointercancel", finalizarInteraccion);
    return () => {
      window.removeEventListener("pointerup", finalizarInteraccion);
      window.removeEventListener("pointercancel", finalizarInteraccion);
    };
  }, []);

  useEffect(() => {
    if (movimientoReducido || pausado || testimonios.length < 2) return undefined;

    let animacion;
    let tiempoAnterior = 0;

    function avanzar(tiempoActual) {
      const pista = pistaRef.current;
      const grupoCopia = grupoCopiaRef.current;

      if (pista && grupoCopia) {
        const distanciaCiclo = grupoCopia.offsetLeft;
        const delta = tiempoAnterior
          ? Math.min(tiempoActual - tiempoAnterior, 50)
          : 0;
        tiempoAnterior = tiempoActual;

        if (distanciaCiclo > 0) {
          const siguiente = pista.scrollLeft + (delta * VELOCIDAD_AUTOMATICA) / 1000;
          pista.scrollLeft = siguiente >= distanciaCiclo ? siguiente % distanciaCiclo : siguiente;
        }
      }

      animacion = window.requestAnimationFrame(avanzar);
    }

    animacion = window.requestAnimationFrame(avanzar);
    return () => window.cancelAnimationFrame(animacion);
  }, [movimientoReducido, pausado, testimonios.length]);

  function desplazar(direccion) {
    const pista = pistaRef.current;
    if (!pista) return;

    const distanciaCiclo = grupoCopiaRef.current?.offsetLeft ?? 0;
    if (direccion < 0 && pista.scrollLeft < 1 && distanciaCiclo > 0) {
      pista.scrollLeft = distanciaCiclo;
    }

    pista.scrollBy({
      left: direccion * pista.clientWidth * 0.85,
      behavior: movimientoReducido ? "auto" : "smooth",
    });
  }

  function alPerderFoco(evento) {
    if (!evento.currentTarget.contains(evento.relatedTarget)) cambiarPausa("foco", false);
  }

  return (
    <section
      className="contenedor py-16"
      aria-labelledby="testimonios-titulo"
      onPointerEnter={(evento) => {
        if (evento.pointerType !== "touch") cambiarPausa("hover", true);
      }}
      onPointerLeave={(evento) => {
        if (evento.pointerType !== "touch") cambiarPausa("hover", false);
      }}
      onFocusCapture={() => cambiarPausa("foco", true)}
      onBlurCapture={alPerderFoco}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="testimonios-titulo"
          className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
        >
          Testimonios
        </h2>

        {testimonios.length > 1 ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => desplazar(-1)}
              aria-label="Testimonios anteriores"
              className="grid size-10 place-items-center rounded-full border border-acero/15 bg-white text-acero transition-all duration-200 hover:-translate-y-0.5 hover:border-azul hover:text-azul hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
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
              className="grid size-10 place-items-center rounded-full border border-acero/15 bg-white text-acero transition-all duration-200 hover:-translate-y-0.5 hover:border-azul hover:text-azul hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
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
        <div
          ref={pistaRef}
          className="carrusel-testimonios @container mt-8 overflow-x-auto overscroll-x-contain"
          onPointerDown={() => cambiarPausa("interaccion", true)}
        >
          <div className="relative flex w-max gap-5">
            <GrupoTestimonios testimonios={testimonios} />
            {testimonios.length > 1 ? (
              <>
                <GrupoTestimonios
                  testimonios={testimonios}
                  duplicado
                  referencia={grupoCopiaRef}
                />
                <GrupoTestimonios testimonios={testimonios} duplicado />
              </>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
