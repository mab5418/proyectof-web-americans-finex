import Link from "next/link";

// Botón del sistema visual: cápsula (border-radius 9999px) con elevación al
// pasar el cursor. Si recibe `href` se renderiza como enlace de Next.

const VARIANTES = {
  primario: "bg-azul text-white hover:bg-azul/90",
  secundario: "bg-arena text-acero hover:bg-arena/80",
  contorno: "border border-azul/30 bg-transparent text-azul hover:border-azul hover:bg-azul/5",
  fantasma: "bg-transparent text-acero shadow-none hover:bg-acero/5 hover:shadow-none",
  whatsapp: "bg-verde text-white hover:bg-verde/90",
  peligro: "bg-rojo text-white hover:bg-rojo/90",
};

const TAMANOS = {
  sm: "h-9 gap-1.5 px-4 text-sm",
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-12 gap-2 px-6 text-base",
};

export function Boton({
  children,
  variante = "primario",
  tamano = "md",
  href,
  className = "",
  cargando = false,
  disabled = false,
  type = "button",
  ...props
}) {
  const clases = [
    "inline-flex items-center justify-center rounded-full font-medium shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    VARIANTES[variante] ?? VARIANTES.primario,
    TAMANOS[tamano] ?? TAMANOS.md,
    className,
  ].join(" ");

  if (href) {
    return (
      <Link href={href} className={clases} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={clases}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...props}
    >
      {cargando ? (
        <span
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  );
}
