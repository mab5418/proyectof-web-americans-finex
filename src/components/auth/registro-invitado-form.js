"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { CampoContrasena } from "@/components/ui/campo-contrasena";
import { api, esErrorApi } from "@/lib/api-client";
import { errorContrasena, errorNombre, errorTelefono } from "@/lib/validaciones";

function erroresDeServidor(err) {
  if (!esErrorApi(err) || !Array.isArray(err.detalles)) return {};
  return Object.fromEntries(
    err.detalles
      .filter((detalle) => detalle?.campo)
      .map((detalle) => [String(detalle.campo).split(".")[0], detalle.mensaje]),
  );
}

export function RegistroInvitadoForm({ invitacion, onCambiar }) {
  const router = useRouter();
  const [datos, setDatos] = useState({
    nombre: "",
    telefono: "",
    contrasena: "",
    confirmar: "",
  });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (!invitacion) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
          Crear cuenta
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-acero/60">
          El registro de vendedores requiere una invitación generada por un administrador.
        </p>

        <div className="mt-6 rounded-2xl border border-dashed border-acero/15 bg-arena/30 p-4 text-sm leading-relaxed text-acero/60">
          Pide a tu administrador un enlace de invitación o inicia sesión si ya tienes cuenta.
        </div>

        <Boton variante="contorno" className="mt-6 w-full" onClick={onCambiar}>
          Iniciar sesión
        </Boton>
      </div>
    );
  }

  function cambiar(clave, valor) {
    setDatos((actuales) => ({ ...actuales, [clave]: valor }));
    setErrores((actuales) => ({ ...actuales, [clave]: undefined }));
  }

  function validar() {
    const nuevos = {};

    const nombre = errorNombre(datos.nombre);
    if (nombre) nuevos.nombre = nombre;

    const telefono = errorTelefono(datos.telefono, { requerido: false });
    if (telefono) nuevos.telefono = telefono;

    const contrasena = errorContrasena(datos.contrasena);
    if (contrasena) nuevos.contrasena = contrasena;

    if (!datos.confirmar) nuevos.confirmar = "Repite la contraseña.";
    else if (datos.confirmar !== datos.contrasena) {
      nuevos.confirmar = "Las contraseñas no coinciden.";
    }

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando || !validar()) return;

    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.crear("/auth/registro", {
        token: invitacion,
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim() || undefined,
        contrasena: datos.contrasena,
      });
      const usuario = respuesta.data;
      router.push(usuario.rol === "ADMIN" ? "/admin" : "/vendedor");
      router.refresh();
    } catch (err) {
      setErrores(erroresDeServidor(err));
      setError(esErrorApi(err) ? err.mensaje : "No se pudo crear la cuenta.");
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
        Crear cuenta
      </h1>
      <p className="mt-2 text-sm text-acero/60">
        Completa tus datos para activar la invitación (válida por 24 horas).
      </p>

      <form onSubmit={alEnviar} className="mt-6 space-y-4" noValidate>
        <Campo
          etiqueta="Nombre completo"
          nombre="nombre"
          id="registro-nombre"
          autoComplete="name"
          value={datos.nombre}
          onChange={(evento) => cambiar("nombre", evento.target.value)}
          error={errores.nombre}
          ayuda="Solo letras y espacios."
          requerido
          maxLength={120}
        />

        <Campo
          etiqueta="Teléfono"
          nombre="telefono"
          id="registro-telefono"
          tipo="tel"
          inputMode="numeric"
          autoComplete="tel"
          value={datos.telefono}
          onChange={(evento) => cambiar("telefono", evento.target.value)}
          error={errores.telefono}
          ayuda="Solo números (7 a 15 dígitos)."
          maxLength={15}
        />

        <CampoContrasena
          etiqueta="Contraseña"
          nombre="contrasena"
          id="registro-contrasena"
          valor={datos.contrasena}
          onChange={(evento) => cambiar("contrasena", evento.target.value)}
          error={errores.contrasena}
          requisitos
          autoComplete="new-password"
          requerido
        />

        <CampoContrasena
          etiqueta="Confirmar contraseña"
          nombre="confirmar"
          id="registro-confirmar"
          valor={datos.confirmar}
          onChange={(evento) => cambiar("confirmar", evento.target.value)}
          error={errores.confirmar}
          autoComplete="new-password"
          requerido
        />

        {error ? (
          <p role="alert" className="rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
            {error}
          </p>
        ) : null}

        <Boton type="submit" cargando={enviando} className="w-full">
          Crear cuenta
        </Boton>
      </form>

      <p className="mt-6 text-center text-sm text-acero/60">
        ¿Ya tienes cuenta?{" "}
        <button
          type="button"
          onClick={onCambiar}
          className="font-medium text-azul hover:underline"
        >
          Iniciar sesión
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
