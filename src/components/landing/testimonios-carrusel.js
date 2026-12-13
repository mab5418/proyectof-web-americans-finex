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

function inicial(nombre = "") {
  return nombre.trim().charAt(0).toUpperCase() || "?";
}

// Carrusel horizontal con scroll-snap nativo (sin dependencias pesadas).
// Mientras no existan testimonios reales se muestra un estado vacío discreto:
// nunca se inventan nombres ni reseñas.
export function TestimoniosCarrusel({ testimonios = TESTIMONIOS }) {
  return (
    <section className="contenedor py-16" aria-labelledby="testimonios-titulo">
      <h2
        id="testimonios-titulo"
        className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
      >
        Testimonios
      </h2>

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
        <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
          {testimonios.map((testimonio) => (
            <li
              key={testimonio.id}
              className="w-[85%] shrink-0 snap-start rounded-3xl border border-acero/10 bg-white p-6 shadow-sm sm:w-[45%] lg:w-[32%]"
            >
              <div className="flex gap-0.5 text-azul" aria-hidden="true">
                {Array.from({ length: Math.max(0, Math.min(5, testimonio.calificacion ?? 0)) }, (_, i) => (
                  <Estrella key={i} className="size-4" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-acero/75">“{testimonio.texto}”</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-arena font-semibold text-azul">
                  {inicial(testimonio.nombre)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-acero">
                    {testimonio.nombre}
                  </span>
                  {testimonio.cargo ? (
                    <span className="block text-xs text-acero/55">{testimonio.cargo}</span>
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
