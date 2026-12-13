"use client";

import { Boton } from "@/components/ui/boton";
import { Logo } from "@/components/layout/logo";

// Límite de error del segmento raíz. Debe ser Client Component y no expone
// detalles técnicos al usuario.
export default function Error({ reset }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-arena/40 px-4 py-16 text-center">
      <Logo titulo="AMERICANS FINEX" className="h-12 w-auto" />

      <p className="mt-10 text-6xl font-bold tracking-tight text-rojo">¡Ups!</p>
      <h1 className="mt-4 text-2xl font-semibold text-acero sm:text-3xl">Algo salió mal</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-acero/60">
        Ocurrió un error inesperado al mostrar esta página. Puedes intentarlo de nuevo o volver al
        inicio.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Boton onClick={reset}>Intentar de nuevo</Boton>
        <Boton href="/" variante="contorno">
          Volver al inicio
        </Boton>
      </div>
    </div>
  );
}
