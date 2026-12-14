"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { CampoContrasena } from "@/components/ui/campo-contrasena";
import { api, esErrorApi } from "@/lib/api-client";
import { prepararAudioSonido, reproducirSonido } from "@/lib/sonidos";

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MENSAJE_CREDENCIALES = "No se pudo iniciar sesión. Verifica el correo y la contraseña.";

function erroresDeServidor(err) {
  if (!esErrorApi(err) || err.codigo !== "VALIDACION" || !Array.isArray(err.detalles)) {
    return {};
  }

  const errores = {};
  for (const detalle of err.detalles) {
    const campo = String(detalle?.campo ?? "").split(".")[0];
    if (campo === "email") {
      errores.email =
        typeof detalle.mensaje === "string" && detalle.mensaje.toLowerCase().includes("válido")
          ? "Escribe un correo válido (ejemplo@dominio.com)."
          : "Escribe tu correo.";
    }
    if (campo === "contrasena") errores.contrasena = "Escribe tu contraseña.";
  }

  return errores;
}

function mensajeDeServidor(err) {
  if (!esErrorApi(err)) return "No se pudo iniciar sesión. Inténtalo nuevamente.";
  if (err.codigo === "CREDENCIALES_INVALIDAS") return MENSAJE_CREDENCIALES;
  if (err.codigo === "VALIDACION") return "Revisa los campos indicados.";
  if (err.codigo === "INTERNO") return "Ocurrió un problema. Inténtalo más tarde.";
  return "No se pudo iniciar sesión. Inténtalo nuevamente.";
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
    setError(null);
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
    if (enviando) return;

    prepararAudioSonido();
    setError(null);
    if (!validar()) {
      reproducirSonido("error");
      return;
    }

    setEnviando(true);

    try {
      const respuesta = await api.crear("/auth/login", {
        email: datos.email.trim(),
        contrasena: datos.contrasena,
      });
      const usuario = respuesta.data;
      router.push(usuario.rol === "ADMIN" ? "/admin" : "/vendedor");
      router.refresh();
    } catch (err) {
      const erroresServidor = erroresDeServidor(err);
      setErrores(erroresServidor);

      if (esErrorApi(err) && err.codigo === "CREDENCIALES_INVALIDAS") {
        setErrores({
          email: "Revisa el correo ingresado.",
          contrasena: "Revisa la contraseña.",
        });
        setDatos((actuales) => ({ ...actuales, contrasena: "" }));
        setError(MENSAJE_CREDENCIALES);
      } else {
        setError(
          Object.keys(erroresServidor).length > 0
            ? null
            : mensajeDeServidor(err),
        );
      }

      reproducirSonido("error");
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
          autoCapitalize="none"
          spellCheck={false}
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
