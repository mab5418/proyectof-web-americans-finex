import estilos from "./exito-svg.module.css";

// Animación de éxito: el arco y el check se dibujan con
// stroke-dasharray/stroke-dashoffset. Decorativa: el encabezado de la página
// comunica el resultado.
export function ExitoSvg({ className = "" }) {
  return (
    <svg
      viewBox="0 0 52 52"
      fill="none"
      className={`size-12 ${className}`}
      aria-hidden="true"
    >
      <circle
        className={estilos.arco}
        cx="26"
        cy="26"
        r="24"
        stroke="#16a34a"
        strokeWidth="3"
      />
      <path
        className={estilos.check}
        d="M15 27l7 7 15-15"
        stroke="#16a34a"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
