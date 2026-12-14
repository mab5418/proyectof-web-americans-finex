import { Suspense } from "react";

import { CapsulaAuth } from "@/components/auth/capsula-auth";
import { CapsulaAuthUrl } from "@/components/auth/capsula-auth-url";
import { metadatosPagina } from "@/lib/seo";

export const metadata = metadatosPagina({
  titulo: "Iniciar sesión",
  ruta: "/login",
  noindex: true,
});

export default function LoginPage() {
  return (
    <Suspense fallback={<CapsulaAuth />}>
      <CapsulaAuthUrl />
    </Suspense>
  );
}
