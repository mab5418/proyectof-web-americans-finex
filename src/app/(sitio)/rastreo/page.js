import { Suspense } from "react";
import { redirect } from "next/navigation";

import { Boton } from "@/components/ui/boton";
import { NEGOCIO } from "@/data/contenido-oficial";
import { metadatosPagina } from "@/lib/seo";

export const metadata = metadatosPagina({
  titulo: "Consultar reserva",
  ruta: "/rastreo",
  noindex: true,
});

export default function ConsultarReservaPage({ searchParams }) {
  return (
    <section className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-acero sm:text-4xl">
        Consultar reserva
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-acero/60">
        Ingresa el código que recibiste al crear tu reserva para ver su estado.
      </p>

      <form action="/rastreo" method="get" className="mt-6 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="codigo" className="sr-only">
          Código de reserva
        </label>
        <input
          id="codigo"
          name="codigo"
          required
          autoComplete="off"
          placeholder="AF-XXXXXXXX"
          className="h-11 flex-1 rounded-full border border-acero/15 bg-white px-5 text-sm uppercase tracking-wide text-acero placeholder:text-acero/35 focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        />
        <Boton type="submit">Consultar</Boton>
      </form>

      <p className="mt-6 text-sm text-acero/60">
        ¿Perdiste tu código?{" "}
        <a
          href={NEGOCIO.whatsappEnlace}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-verde hover:underline"
        >
          Escríbenos por WhatsApp
        </a>
      </p>

      <Suspense fallback={null}>
        <Redireccion searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

// Con ?codigo=... redirige a la página de seguimiento. Vive dentro de Suspense
// porque searchParams es dato de petición (cacheComponents).
async function Redireccion({ searchParams }) {
  const { codigo } = (await searchParams) ?? {};
  if (codigo) redirect(`/rastreo/${encodeURIComponent(String(codigo).trim().toUpperCase())}`);
  return null;
}
