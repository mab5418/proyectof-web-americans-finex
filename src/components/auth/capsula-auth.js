"use client";

import { useState } from "react";

import { Logo } from "@/components/layout/logo";
import { HERO, NEGOCIO } from "@/data/contenido-oficial";
import { LoginForm } from "./login-form";
import { RegistroInvitadoForm } from "./registro-invitado-form";
import estilos from "./capsula-auth.module.css";

// Cápsula de autenticación con los formularios de login y registro animados.
// El formulario oculto usa `inert`: queda fuera del orden de tabulación y del
// árbol de accesibilidad.
export function CapsulaAuth({ invitacion }) {
  const [vista, setVista] = useState(invitacion ? "registro" : "login");

  return (
    <div className={estilos.contenedor}>
      <div className={estilos.capsula}>
        <aside className={estilos.marca} aria-hidden="true">
          <Logo tono="claro" className="h-12 w-auto" />
          <p className={estilos.marcaTexto}>{HERO.titulo}</p>
          <p className={estilos.marcaPie}>
            {NEGOCIO.nombre} · El Alto y Sucre, Bolivia
          </p>
        </aside>

        <div className={estilos.escenario}>
          <div className={estilos.panelFormularios}>
            <div
              inert={vista !== "login"}
              className={`${estilos.formulario} ${
                vista === "login" ? estilos.visible : estilos.ocultoIzquierda
              }`}
            >
              <LoginForm onCambiar={() => setVista("registro")} />
            </div>

            <div
              inert={vista !== "registro"}
              className={`${estilos.formulario} ${
                vista === "registro" ? estilos.visible : estilos.ocultoDerecha
              }`}
            >
              <RegistroInvitadoForm
                invitacion={invitacion}
                onCambiar={() => setVista("login")}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
