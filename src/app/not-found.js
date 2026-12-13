import { Boton } from "@/components/ui/boton";
import { Logo } from "@/components/layout/logo";
import { NEGOCIO } from "@/data/contenido-oficial";
import { metadatosPagina } from "@/lib/seo";

export const metadata = metadatosPagina({
  titulo: "Página no encontrada",
  ruta: "/404",
  noindex: true,
});

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-arena/40 px-4 py-16 text-center">
      <Logo titulo="AMERICANS FINEX" className="h-12 w-auto" />

      <p className="mt-10 text-7xl font-bold tracking-tight text-azul sm:text-8xl">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-acero sm:text-3xl">
        Página no encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-acero/60">
        La página que buscas no existe o cambió de dirección. Vuelve al inicio o escríbenos por
        WhatsApp.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Boton href="/">Volver al inicio</Boton>
        <Boton
          href={NEGOCIO.whatsappEnlace}
          variante="whatsapp"
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </Boton>
      </div>
    </div>
  );
}
