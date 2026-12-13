import Image from "next/image";

import { Boton } from "@/components/ui/boton";
import { HERO } from "@/data/contenido-oficial";
import estilos from "./hero.module.css";

export function Hero() {
  return (
    <section className={estilos.hero} aria-labelledby="hero-titulo">
      <Image
        src="/images/hero-illimani.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className={estilos.imagen}
      />
      <div className={estilos.velo} aria-hidden="true" />

      <div className={`contenedor ${estilos.contenido}`}>
        <div className="max-w-3xl">
          <h1
            id="hero-titulo"
            className={`${estilos.entrada} text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl`}
          >
            {HERO.titulo}
          </h1>

          <p
            className={`${estilos.entrada} ${estilos.retraso1} mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg`}
          >
            {HERO.subtitulo}
          </p>

          <form
            action="/productos"
            method="get"
            role="search"
            className={`${estilos.buscador} ${estilos.entrada} ${estilos.retraso2} mt-8`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="size-5 shrink-0 text-acero/45"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <label htmlFor="hero-busqueda" className="sr-only">
              Buscar productos
            </label>
            <input
              id="hero-busqueda"
              name="q"
              type="search"
              placeholder="Busca herramientas, materiales o categorías"
              className={estilos.entradaTexto}
            />
            <Boton type="submit" tamano="sm" className="shrink-0">
              Buscar
            </Boton>
          </form>
        </div>
      </div>
    </section>
  );
}
