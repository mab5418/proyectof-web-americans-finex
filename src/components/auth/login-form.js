"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { api, esErrorApi } from "@/lib/api-client";

export function LoginForm({ onCambiar }) {
  const router = useRouter();
  const [datos, setDatos] = useState({ email: "", contrasena: "" });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;

    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.crear("/auth/login", datos);
      const usuario = respuesta.data;
      router.push(usuario.rol === "ADMIN" ? "/admin" : "/vendedor");
      router.refresh();
    } catch (err) {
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
          onChange={(evento) => setDatos({ ...datos, email: evento.target.value })}
          requerido
        />

        <Campo
          etiqueta="Contraseña"
          nombre="contrasena"
          id="login-contrasena"
          tipo="password"
          autoComplete="current-password"
          value={datos.contrasena}
          onChange={(evento) => setDatos({ ...datos, contrasena: evento.target.value })}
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
