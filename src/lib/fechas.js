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

// Nombres de los días usados en la base de datos (1 = lunes, 7 = domingo).
const NOMBRES_DIA = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

// Agrupa días consecutivos con el mismo horario:
// ["Lunes a Viernes: 08:30 a 18:30", "Sábado: 08:30 a 16:00", "Domingo: Cerrado"].
export function resumirHorarios(horarios = []) {
  const ordenados = [...horarios].sort((a, b) => a.diaSemana - b.diaSemana);
  const grupos = [];

  for (const horario of ordenados) {
    const texto = horario.cerrado
      ? "Cerrado"
      : `${horario.horaApertura} a ${horario.horaCierre}`;
    const ultimo = grupos[grupos.length - 1];

    if (ultimo && ultimo.texto === texto && horario.diaSemana === ultimo.hasta + 1) {
      ultimo.hasta = horario.diaSemana;
    } else {
      grupos.push({ desde: horario.diaSemana, hasta: horario.diaSemana, texto });
    }
  }

  return grupos.map(({ desde, hasta, texto }) => {
    const dias =
      desde === hasta ? NOMBRES_DIA[desde] : `${NOMBRES_DIA[desde]} a ${NOMBRES_DIA[hasta]}`;
    return `${dias}: ${texto}`;
  });
}

const FORMATO_FECHA_HORA = new Intl.DateTimeFormat("es-BO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/La_Paz",
});

const FORMATO_FECHA_DIA = new Intl.DateTimeFormat("es-BO", {
  dateStyle: "medium",
  timeZone: "America/La_Paz",
});

// Fecha legible (sin hora) en la zona horaria de Bolivia.
export function formatearFechaDia(fecha) {
  if (!fecha) return null;
  return FORMATO_FECHA_DIA.format(new Date(fecha));
}

// Fecha y hora legibles en la zona horaria de Bolivia.
export function formatearFechaHora(fecha) {
  if (!fecha) return null;
  return FORMATO_FECHA_HORA.format(new Date(fecha));
}
