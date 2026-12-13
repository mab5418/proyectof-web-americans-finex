// Indicador de carga accesible. La animación la desactiva globals.css cuando
// el usuario prefiere movimiento reducido.

const TAMANOS = {
  sm: "size-4",
  md: "size-6",
  lg: "size-10",
};

export function IndicadorCarga({ etiqueta = "Cargando", tamano = "md", className = "" }) {
  return (
    <span role="status" className={`inline-flex items-center justify-center ${className}`}>
      <svg
        className={`${TAMANOS[tamano] ?? TAMANOS.md} animate-spin`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-20" />
        <path
          d="M12 2a10 10 0 0 1 10 10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">{etiqueta}</span>
    </span>
  );
}
