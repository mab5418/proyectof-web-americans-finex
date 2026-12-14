"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { CampoContrasena } from "@/components/ui/campo-contrasena";
import { api, esErrorApi } from "@/lib/api-client";

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function erroresDeServidor(err) {
  if (!esErrorApi(err) || !Array.isArray(err.detalles)) return {};
  return Object.fromEntries(
    err.detalles
      .filter((detalle) => detalle?.campo)
      .map((detalle) => [String(detalle.campo).split(".")[0], detalle.mensaje]),
  );
}

export function LoginForm({ onCambiar }) {
  const router = useRouter();
  const [datos, setDatos] = useState({ email: "", contrasena: "" });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  function cambiar(clave, valor) {
    setDatos((actuales) => ({ ...actuales, [clave]: valor }));
    setErrores((actuales) => ({ ...actuales, [clave]: undefined }));
  }

  function validar() {
    const nuevos = {};
    const correo = datos.email.trim();

    if (!correo) nuevos.email = "Escribe tu correo.";
    else if (!PATRON_CORREO.test(correo)) nuevos.email = "Escribe un correo válido (ejemplo@dominio.com).";

    if (!datos.contrasena) nuevos.contrasena = "Escribe tu contraseña.";

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando || !validar()) return;

    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.crear("/auth/login", {
        email: datos.email.trim(),
        contrasena: datos.contrasena,
      });
      const usuario = respuesta.data;
      router.push(usuario.rol === "ADMIN" ? "/admin" : "/vendedor");
      router.refresh();
    } catch (err) {
      setErrores(erroresDeServidor(err));
      setError(esErrorApi(err) ? err.mensaje : "No se pudo iniciar sesión.");
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
        Iniciar sesión
      </h1>
      <p className="mt-2 text-sm text-acero/60">Accede a tu panel de AMERICANS FINEX.</p>

      <form onSubmit={alEnviar} className="mt-6 space-y-4" noValidate>
        <Campo
          etiqueta="Correo"
          nombre="email"
          id="login-email"
          tipo="email"
          autoComplete="email"
          value={datos.email}
          onChange={(evento) => cambiar("email", evento.target.value)}
          error={errores.email}
          requerido
        />

        <CampoContrasena
          etiqueta="Contraseña"
          nombre="contrasena"
          id="login-contrasena"
          valor={datos.contrasena}
          onChange={(evento) => cambiar("contrasena", evento.target.value)}
          error={errores.contrasena}
          autoComplete="current-password"
          requerido
        />

        {error ? (
          <p role="alert" className="rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
            {error}
          </p>
        ) : null}

        <Boton type="submit" cargando={enviando} className="w-full">
          Entrar
        </Boton>
      </form>

      <p className="mt-6 text-center text-sm text-acero/60">
        ¿Tienes una invitación?{" "}
        <button
          type="button"
          onClick={onCambiar}
          className="font-medium text-azul hover:underline"
        >
          Crear cuenta
        </button>
      </p>

      <p className="mt-6 text-center text-xs text-acero/40">
        <Link href="/" className="transition-colors hover:text-azul">
          Volver al sitio
        </Link>
      </p>
    </div>
  );
}
