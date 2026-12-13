import Link from "next/link";

// Flip card de categoría. El reverso es decorativo (aria-hidden): el enlace ya
// tiene un nombre accesible propio. En pantallas táctiles la cara frontal
// muestra siempre "Ver productos", de modo que el giro es solo una mejora.
//
// Los íconos son ilustraciones SVG propias del rubro. Cuando exista fotografía
// real en Cloudinary, la cara frontal podrá sustituirlos por next/image.

const ICONOS = {
  mallas: (
    <>
      <path d="M8 16h32M8 24h32M8 32h32" />
      <path d="M16 8v32M24 8v32M32 8v32" />
    </>
  ),
  "acero-galvanizado": (
    <>
      <rect x="7" y="12" width="34" height="24" rx="3" />
      <path d="M13 31 29 17M20 32l13-11" />
    </>
  ),
  cadenas: (
    <>
      <ellipse cx="15" cy="24" rx="8" ry="5.5" transform="rotate(-25 15 24)" />
      <ellipse cx="24" cy="24" rx="8" ry="5.5" transform="rotate(-25 24 24)" />
      <ellipse cx="33" cy="24" rx="8" ry="5.5" transform="rotate(-25 33 24)" />
    </>
  ),
  llantas: (
    <>
      <circle cx="24" cy="24" r="16" />
      <circle cx="24" cy="24" r="6.5" />
      <path d="M24 8v9.5M24 30.5V40M8 24h9.5M30.5 24H40" />
    </>
  ),
  mangueras: (
    <>
      <path d="M8 36c8 0 10-8 16-8s6-8 14-8" />
      <path d="M8 29c8 0 10-8 16-8s6-8 14-8" />
      <rect x="34" y="9" width="7" height="9" rx="2" />
    </>
  ),
  combos: (
    <>
      <rect x="7" y="18" width="34" height="20" rx="3" />
      <path d="M18 18v-4a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4" />
      <path d="M7 27h34" />
      <path d="M21 27v4h6v-4" />
    </>
  ),
  discos: (
    <>
      <circle cx="24" cy="24" r="16" />
      <circle cx="24" cy="24" r="4" />
      <path d="M24 8v6M24 34v6M8 24h6M34 24h6" />
    </>
  ),
  hachas: (
    <>
      <path d="M11 37 29 19" />
      <path d="M22 8c7 0 13 4 17 10-4 2-8 3-12 3-4-1-7-4-8-8 0-2 1-4 3-5Z" />
    </>
  ),
  generico: (
    <>
      <path d="M21 7H8v13l14 14a2.5 2.5 0 0 0 3.5 0l9.5-9.5a2.5 2.5 0 0 0 0-3.5L21 7Z" />
      <circle cx="14" cy="13" r="2" />
    </>
  ),
};

// Paleta oficial alternada para el círculo del ícono.
const ACENTOS = [
  "bg-azul text-white",
  "bg-arena text-azul",
  "bg-acero text-white",
  "bg-rojo text-white",
];

function IconoCategoria({ slug, className = "size-8" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONOS[slug] ?? ICONOS.generico}
    </svg>
  );
}

export function CategoriaCard({ categoria, indice = 0 }) {
  const acento = ACENTOS[indice % ACENTOS.length];

  return (
    <Link
      href={`/productos?categoria=${categoria.slug}`}
      aria-label={`Ver productos de la categoría ${categoria.nombre}`}
      className="group block h-44 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-azul"
    >
      <div className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)]">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl border border-acero/10 bg-white p-5 text-center shadow-sm [backface-visibility:hidden]">
          <span className={`grid size-16 place-items-center rounded-full ${acento}`}>
            <IconoCategoria slug={categoria.slug} />
          </span>
          <span className="text-sm font-semibold leading-tight text-acero">
            {categoria.nombre}
          </span>
          <span className="text-xs font-medium text-azul">Ver productos</span>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-azul p-5 text-center text-white [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <IconoCategoria slug={categoria.slug} />
          <span className="text-base font-semibold leading-tight">{categoria.nombre}</span>
          <span className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium">
            Explorar categoría
          </span>
        </div>
      </div>
    </Link>
  );
}
