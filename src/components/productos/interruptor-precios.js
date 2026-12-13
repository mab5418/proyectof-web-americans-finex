import Link from "next/link";

// Interruptor de visualización Por Menor / Por Mayor.
// Solo cambia el precio que se muestra en el catálogo: el servidor siempre
// recalcula el precio aplicable según la cantidad de cada producto.
export function InterruptorPrecios({ vista = "menor", hrefMenor, hrefMayor }) {
  const clase = (activa) =>
    `inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors ${
      activa ? "bg-azul text-white" : "text-acero/60 hover:text-azul"
    }`;

  return (
    <div
      role="group"
      aria-label="Tipo de precio a mostrar"
      className="inline-flex items-center rounded-full border border-acero/15 bg-white p-1"
    >
      <Link
        href={hrefMenor}
        aria-current={vista === "menor" ? "true" : undefined}
        className={clase(vista === "menor")}
      >
        Por menor
      </Link>
      <Link
        href={hrefMayor}
        aria-current={vista === "mayor" ? "true" : undefined}
        className={clase(vista === "mayor")}
      >
        Por mayor
      </Link>
    </div>
  );
}
