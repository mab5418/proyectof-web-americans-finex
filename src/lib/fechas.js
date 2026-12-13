// Utilidades de fechas (las fechas se almacenan en UTC).

// Devuelve el inicio del día (medianoche UTC) de una fecha.
export function inicioDelDia(fecha = new Date()) {
  const d = new Date(fecha);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// Devuelve una fecha ISO en formato corto (YYYY-MM-DD) en hora local de Bolivia.
export function formatearFecha(fecha) {
  if (!fecha) return null;
  return new Date(fecha).toISOString().slice(0, 10);
}

// Suma días a una fecha.
export function sumarDias(fecha, dias) {
  const d = new Date(fecha);
  d.setDate(d.getDate() + dias);
  return d;
}
