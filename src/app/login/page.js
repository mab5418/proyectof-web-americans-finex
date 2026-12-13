import { Suspense } from "react";

import { CapsulaAuth } from "@/components/auth/capsula-auth";
import { metadatosPagina } from "@/lib/seo";

export const metadata = metadatosPagina({
  titulo: "Iniciar sesión",
  ruta: "/login",
  noindex: true,
});

export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<CapsulaAuth />}>
      <CapsulaConParametros searchParams={searchParams} />
    </Suspense>
  );
}

async function CapsulaConParametros({ searchParams }) {
  const parametros = (await searchParams) ?? {};
  const invitacion =
    typeof parametros.invitacion === "string" ? parametros.invitacion : undefined;

  return <CapsulaAuth invitacion={invitacion} />;
}
