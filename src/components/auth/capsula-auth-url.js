"use client";

import { useSearchParams } from "next/navigation";

import { CapsulaAuth } from "./capsula-auth";

// Lee la invitación desde la URL en el cliente. La página queda estática y la
// navegación desde el sitio resuelve este valor sin esperar al servidor.
export function CapsulaAuthUrl() {
  const parametros = useSearchParams();
  const invitacion = parametros.get("invitacion") ?? undefined;

  return <CapsulaAuth invitacion={invitacion} />;
}
