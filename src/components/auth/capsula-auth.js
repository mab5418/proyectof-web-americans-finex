"use client";

import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Logo } from "@/components/layout/logo";
import { HERO, NEGOCIO } from "@/data/contenido-oficial";
import { LoginForm } from "./login-form";
import { RegistroInvitadoForm } from "./registro-invitado-form";
import estilos from "./capsula-auth.module.css";

// Cápsula de autenticación con panel deslizante y formularios animados.
// El formulario oculto usa `inert`: queda fuera del orden de tabulación y del
// árbol de accesibilidad.
export function CapsulaAuth({ invitacion }) {
  const [vista, setVista] = useState(invitacion ? "registro" : "login");
  const enRegistro = vista === "registro";

  return (
    <div className={estilos.contenedor}>
      <div
        className={`${estilos.capsula} ${
          enRegistro ? estilos.modoRegistro : estilos.modoLogin
        }`}
      >
        <div className={estilos.escenario}>
          <div
            inert={enRegistro}
            className={`${estilos.celdaFormulario} ${estilos.celdaLogin} ${
              !enRegistro ? estilos.formularioActivo : estilos.formularioSalienteIzquierda
            }`}
          >
            <LoginForm onCambiar={() => setVista("registro")} />
          </div>

          <div
            inert={!enRegistro}
            className={`${estilos.celdaFormulario} ${estilos.celdaRegistro} ${
              enRegistro ? estilos.formularioActivo : estilos.formularioSalienteDerecha
            }`}
          >
            <RegistroInvitadoForm
              invitacion={invitacion}
              onCambiar={() => setVista("login")}
            />
          </div>
        </div>

        <aside className={estilos.panelDeslizante}>
          <div className={estilos.marcaCabecera} aria-hidden="true">
            <Logo tono="claro" className="h-12 w-auto" />
          </div>

          <div className={estilos.marcaCuerpo}>
            <p className={estilos.marcaTexto} aria-hidden="true">
              {HERO.titulo}
            </p>
            <div className={estilos.marcaAccion}>
              <Boton
                type="button"
                variante="contorno"
                onClick={() => setVista(enRegistro ? "login" : "registro")}
                className="border-white/35 bg-white/10 text-white hover:border-white hover:bg-white hover:text-acero"
              >
                {enRegistro ? "Iniciar sesión" : "Crear cuenta"}
              </Boton>
            </div>
          </div>

          <p className={estilos.marcaPie} aria-hidden="true">
            {NEGOCIO.nombre} · El Alto y Sucre, Bolivia
          </p>
        </aside>
      </div>
    </div>
  );
}
