// Campo de formulario accesible: etiqueta, ayuda y error conectados mediante
// aria-describedby / aria-invalid.

function mensajes({ campoId, ayuda, error }) {
  const ayudaId = ayuda ? `${campoId}-ayuda` : null;
  const errorId = error ? `${campoId}-error` : null;
  return {
    ayudaId,
    errorId,
    descrito: [ayudaId, errorId].filter(Boolean).join(" ") || undefined,
  };
}

function Etiqueta({ campoId, etiqueta, requerido }) {
  if (!etiqueta) return null;

  return (
    <label htmlFor={campoId} className="text-sm font-medium text-acero">
      {etiqueta}
      {requerido ? (
        <span className="text-rojo" aria-hidden="true">
          {" "}
          *
        </span>
      ) : null}
    </label>
  );
}

function Mensajes({ ayuda, error, ayudaId, errorId }) {
  return (
    <>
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
    </>
  );
}

const CLASES_CONTROL =
  "w-full rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero placeholder:text-acero/40 transition-colors focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo aria-[invalid=true]:ring-rojo/20";

export function Campo({
  etiqueta,
  nombre,
  id,
  tipo = "text",
  error,
  ayuda,
  requerido = false,
  className = "",
  ...props
}) {
  const campoId = id ?? nombre;
  const { ayudaId, errorId, descrito } = mensajes({ campoId, ayuda, error });

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <Etiqueta campoId={campoId} etiqueta={etiqueta} requerido={requerido} />
      <input
        id={campoId}
        name={nombre}
        type={tipo}
        required={requerido}
        aria-invalid={error ? true : undefined}
        aria-describedby={descrito}
        className={`h-11 ${CLASES_CONTROL}`}
        {...props}
      />
      <Mensajes ayuda={ayuda} error={error} ayudaId={ayudaId} errorId={errorId} />
    </div>
  );
}

export function CampoArea({
  etiqueta,
  nombre,
  id,
  filas = 4,
  error,
  ayuda,
  requerido = false,
  className = "",
  ...props
}) {
  const campoId = id ?? nombre;
  const { ayudaId, errorId, descrito } = mensajes({ campoId, ayuda, error });

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <Etiqueta campoId={campoId} etiqueta={etiqueta} requerido={requerido} />
      <textarea
        id={campoId}
        name={nombre}
        rows={filas}
        required={requerido}
        aria-invalid={error ? true : undefined}
        aria-describedby={descrito}
        className={`${CLASES_CONTROL} py-3`}
        {...props}
      />
      <Mensajes ayuda={ayuda} error={error} ayudaId={ayudaId} errorId={errorId} />
    </div>
  );
}
