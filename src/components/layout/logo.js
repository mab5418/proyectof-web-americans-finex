// Logo corporativo de AMERICANS FINEX.
//
// Marca geométrica (cuadro redondeado azul con la "A" en blanco y acento rojo)
// y logotipo tipográfico en Poppins. Es un SVG autocontenido, reutilizable en
// sidebar, navegación móvil y footer.

export function Logo({ variante = "completo", tono = "oscuro", titulo, className = "" }) {
  const compacto = variante === "compacto";
  const claro = tono === "claro";

  const fondoMarca = claro ? "#ffffff" : "#1664b0";
  const trazoMarca = claro ? "#1664b0" : "#ffffff";
  const colorPrincipal = claro ? "#ffffff" : "#0f172a";
  const colorSecundario = claro ? "#efe8de" : "#1664b0";

  const accesibilidad = titulo
    ? { role: "img", "aria-label": titulo }
    : { "aria-hidden": true, focusable: false };

  const estiloTexto = { fontFamily: "var(--font-poppins), Poppins, sans-serif" };

  return (
    <svg
      viewBox={compacto ? "0 0 48 48" : "0 0 210 48"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...accesibilidad}
    >
      <rect x="2" y="2" width="44" height="44" rx="14" fill={fondoMarca} />
      <path
        d="M13 35 24 12l11 23"
        stroke={trazoMarca}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17.5 27h13" stroke={trazoMarca} strokeWidth="4" strokeLinecap="round" />
      <circle cx="37" cy="37" r="4" fill="#d21624" />

      {!compacto ? (
        <g>
          <text
            x="60"
            y="21"
            fill={colorPrincipal}
            fontSize="15.5"
            fontWeight="600"
            letterSpacing="0.5"
            style={estiloTexto}
          >
            AMERICANS
          </text>
          <text
            x="60"
            y="40"
            fill={colorSecundario}
            fontSize="15.5"
            fontWeight="700"
            letterSpacing="3.2"
            style={estiloTexto}
          >
            FINEX
          </text>
        </g>
      ) : null}
    </svg>
  );
}
