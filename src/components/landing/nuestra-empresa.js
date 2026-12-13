import { NEGOCIO, NUESTRA_EMPRESA } from "@/data/contenido-oficial";

export function NuestraEmpresa() {
  return (
    <section id="empresa" className="bg-arena/45" aria-labelledby="empresa-titulo">
      <div className="contenedor grid gap-10 py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <h2
            id="empresa-titulo"
            className="max-w-md text-3xl font-semibold leading-tight tracking-tight text-acero sm:text-4xl"
          >
            {NUESTRA_EMPRESA.titulo}
          </h2>

          <div className="mt-6 h-1 w-16 rounded-full bg-rojo" aria-hidden="true" />

          <a
            href={NEGOCIO.whatsappEnlace}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-verde px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-verde/90 hover:shadow-md"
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
            Escríbenos por WhatsApp
          </a>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-acero/75 sm:text-base">
          {NUESTRA_EMPRESA.parrafos.map((parrafo, indice) => (
            <p key={indice}>{parrafo}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
