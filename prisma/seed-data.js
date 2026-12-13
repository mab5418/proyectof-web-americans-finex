// Datos oficiales de AMERICANS FINEX (fuente de verdad).
//
// Estos valores NO deben sustituirse por contenido genérico. Los productos,
// precios, SKU y existencias se incorporarán únicamente cuando el negocio los
// proporcione; por eso el seed solo registra categorías, sucursales y horarios.

// Horario general (zona horaria America/La_Paz).
// diaSemana: 1 = Lunes ... 7 = Domingo. Las horas usan formato "HH:MM".
export const HORARIO_GENERAL = [
  { diaSemana: 1, horaApertura: "08:30", horaCierre: "18:30", cerrado: false }, // Lunes
  { diaSemana: 2, horaApertura: "08:30", horaCierre: "18:30", cerrado: false }, // Martes
  { diaSemana: 3, horaApertura: "08:30", horaCierre: "18:30", cerrado: false }, // Miércoles
  { diaSemana: 4, horaApertura: "08:30", horaCierre: "18:30", cerrado: false }, // Jueves
  { diaSemana: 5, horaApertura: "08:30", horaCierre: "18:30", cerrado: false }, // Viernes
  { diaSemana: 6, horaApertura: "08:30", horaCierre: "16:00", cerrado: false }, // Sábado
  { diaSemana: 7, horaApertura: "00:00", horaCierre: "00:00", cerrado: true }, // Domingo
];

// Ocho categorías oficiales, en su orden de presentación.
export const CATEGORIAS = [
  { nombre: "Mallas", slug: "mallas", orden: 1 },
  { nombre: "Acero Galvanizado", slug: "acero-galvanizado", orden: 2 },
  { nombre: "Cadenas", slug: "cadenas", orden: 3 },
  { nombre: "Llantas", slug: "llantas", orden: 4 },
  { nombre: "Mangueras", slug: "mangueras", orden: 5 },
  { nombre: "Combos", slug: "combos", orden: 6 },
  { nombre: "Discos", slug: "discos", orden: 7 },
  { nombre: "Hachas", slug: "hachas", orden: 8 },
];

function enlaceMaps(direccion) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
}

// Sucursales oficiales con sus direcciones y contacto.
export const SUCURSALES = [
  {
    nombre: "El Alto",
    slug: "el-alto",
    ciudad: "El Alto",
    direccion:
      "Zona Villa Bolívar A, calle Marcelo Quiroga Santa Cruz Nro 100, El Alto – La Paz - Bolivia. Ventas por Mayor y Menor.",
    telefono: "63060056",
    whatsapp: "59163060056",
    mapsUrl: enlaceMaps(
      "Zona Villa Bolívar A, calle Marcelo Quiroga Santa Cruz Nro 100, El Alto, La Paz, Bolivia",
    ),
  },
  {
    nombre: "Sucre",
    slug: "sucre",
    ciudad: "Sucre",
    direccion: "Adela Zamudio 72, Sucre - Bolivia. Ventas por Mayor y Menor.",
    telefono: "63060056",
    whatsapp: "59163060056",
    mapsUrl: enlaceMaps("Adela Zamudio 72, Sucre, Bolivia"),
  },
];
