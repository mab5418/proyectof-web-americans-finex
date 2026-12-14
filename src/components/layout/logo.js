// Emblema geométrico y logotipo tipográfico de AMERICANS FINEX.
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
      viewBox={compacto ? "0 0 52 52" : "0 0 244 52"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...accesibilidad}
    >
      <path
        d="M26 2.5 47.5 14.8v22.4L26 49.5 4.5 37.2V14.8L26 2.5Z"
        fill={fondoMarca}
      />
      <path
        d="m13 36 11.1-22h3.8L39 36h-6.2l-6.8-14.4L19.2 36H13Z"
        fill={trazoMarca}
      />
      <path d="M19.2 29.5h13.1l-2.4 4.7H16.8l2.4-4.7Z" fill="#d21624" />
      <path d="m39 12 3.5 2v4L39 20l-3.5-2v-4l3.5-2Z" fill="#efe8de" />

      {!compacto ? (
        <g>
          <text
            x="64"
            y="23"
            fill={colorPrincipal}
            fontSize="17"
            fontWeight="600"
            letterSpacing="0.35"
            style={estiloTexto}
          >
            AMERICANS
          </text>
          <text
            x="64"
            y="43"
            fill={colorSecundario}
            fontSize="17"
            fontWeight="700"
            letterSpacing="3.8"
            style={estiloTexto}
          >
            FINEX
          </text>
        </g>
      ) : null}
    </svg>
  );
}
