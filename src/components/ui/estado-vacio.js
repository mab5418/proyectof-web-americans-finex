// Estado vacío reutilizable: sección discreta para listas o secciones sin
// contenido todavía (por ejemplo, testimonios pendientes de datos reales).

export function EstadoVacio({ titulo, descripcion, icono = null, accion = null, className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-10 text-center ${className}`}
    >
      {icono}
      <p className="text-base font-semibold text-acero">{titulo}</p>
      {descripcion ? <p className="max-w-md text-sm text-acero/60">{descripcion}</p> : null}
      {accion}
    </div>
  );
}
