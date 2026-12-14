"use client";

// Campo de contraseña con visor (ojo) siempre visible y lista de requisitos.
// El botón nunca se oculta mientras se escribe.

import { useState } from "react";

import { estadoRequisitosContrasena } from "@/lib/validaciones";

const CLASES_CONTROL =
  "h-11 w-full rounded-2xl border border-acero/15 bg-white pl-4 pr-12 text-sm text-acero placeholder:text-acero/40 transition-colors focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo aria-[invalid=true]:ring-rojo/20";

function IconoOjo({ tachado }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {tachado ? <path d="m4 4 16 16" /> : null}
    </svg>
  );
}

export function RequisitosContrasena({ valor = "" }) {
  const requisitos = estadoRequisitosContrasena(valor);

  return (
    <ul className="mt-1 grid gap-1 text-xs sm:grid-cols-2" aria-label="Requisitos de la contraseña">
      {requisitos.map((requisito) => (
        <li
          key={requisito.clave}
          className={`flex items-center gap-1.5 ${
            requisito.cumple ? "text-verde" : "text-acero/50"
          }`}
        >
          <span
            className={`grid size-4 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
              requisito.cumple ? "bg-verde/15 text-verde" : "bg-acero/10 text-acero/50"
            }`}
            aria-hidden="true"
          >
            {requisito.cumple ? "✓" : "·"}
          </span>
          {requisito.etiqueta}
        </li>
      ))}
    </ul>
  );
}

export function CampoContrasena({
  etiqueta,
  nombre,
  id,
  valor = "",
  onChange,
  error,
  ayuda,
  requisitos = false,
  autoComplete = "new-password",
  maxLength = 200,
  placeholder,
  requerido = false,
}) {
  const [visible, setVisible] = useState(false);
  const campoId = id ?? nombre;
  const errorId = `${campoId}-error`;
  const ayudaId = `${campoId}-ayuda`;
  const descrito = [ayuda ? ayudaId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={campoId} className="text-sm font-medium text-acero">
        {etiqueta}
        {requerido ? (
          <span className="text-rojo" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>

      <div className="relative">
        <input
          id={campoId}
          name={nombre}
          type={visible ? "text" : "password"}
          value={valor}
          onChange={onChange}
          autoComplete={autoComplete}
          maxLength={maxLength}
          placeholder={placeholder}
          required={requerido}
          aria-invalid={error ? true : undefined}
          aria-describedby={descrito || undefined}
          className={CLASES_CONTROL}
        />

        <button
          type="button"
          onClick={() => setVisible((actual) => !actual)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          aria-controls={campoId}
          title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute right-1 top-1 grid size-9 place-items-center rounded-full text-acero/55 transition-colors hover:bg-arena hover:text-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
        >
          <IconoOjo tachado={visible} />
        </button>
      </div>

      {requisitos ? <RequisitosContrasena valor={valor} /> : null}

      {ayuda ? (
        <p id={ayudaId} className="text-xs text-acero/60">
          {ayuda}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-rojo">
          {error}
        </p>
      ) : null}
    </div>
  );
}
