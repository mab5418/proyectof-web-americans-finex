// Selector de sucursal de retiro para el paso de datos de la reserva.
export function SelectorSucursal({ sucursales = [], valor, onChange, error }) {
  const id = "sucursal-retiro";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-acero">
        Sucursal de retiro
        <span className="text-rojo" aria-hidden="true">
          {" "}
          *
        </span>
      </label>

      <select
        id={id}
        name="sucursalId"
        value={valor}
        onChange={(evento) => onChange(evento.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero transition-colors focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo"
      >
        <option value="">Selecciona una sucursal</option>
        {sucursales.map((sucursal) => (
          <option key={sucursal.id} value={sucursal.id}>
            {sucursal.nombre} – {sucursal.ciudad}
          </option>
        ))}
      </select>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rojo">
          {error}
        </p>
      ) : null}
    </div>
  );
}
