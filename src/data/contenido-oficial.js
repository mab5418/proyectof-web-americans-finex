// Contenido institucional oficial de AMERICANS FINEX.
//
// Fuente de verdad: PLAN.md (§8, "Datos oficiales del negocio").
// No deben inventarse nombres, testimonios, productos, precios ni variantes
// de estos textos. Las categorías y sucursales viven en la base de datos.

export const NEGOCIO = {
  nombre: "AMERICANS FINEX",
  moneda: "BOB",
  telefono: "63060056",
  whatsapp: "59163060056",
  whatsappEnlace: "https://wa.me/59163060056",
  pais: "Bolivia",
};

export const HERO = {
  titulo: "Comprometidos con cada proyecto, en cada rincón de Bolivia",
  subtitulo:
    "En AMERICANS FINEX encontrarás herramientas y materiales de construcción seleccionados para ofrecer rendimiento, confianza y respaldo en cada etapa de tu obra.",
};

export const NUESTRA_EMPRESA = {
  titulo: "Construyendo confianza, impulsando proyectos",
  // Transcripción literal del texto oficial. La grafía "AMERCANS FINEX"
  // (sin la letra "I" después de la "R") fue suministrada por el negocio y no
  // debe corregirse sin autorización expresa.
  parrafos: [
    "En AMERCANS FINEX trabajamos para brindar soluciones confiables en herramientas, equipos y materiales de construcción para profesionales, empresas y familias que buscan calidad y respaldo en cada proyecto.",
    "Nuestra experiencia y compromiso nos permiten ofrecer una amplia variedad de productos seleccionados para satisfacer las necesidades del sector de la construcción, remodelación, ferretería e industria. Atendemos tanto ventas al por mayor como al por menor, garantizando productos de calidad, disponibilidad de stock y una atención cercana orientada a las necesidades de cada cliente.",
    "Creemos que cada obra representa una oportunidad para transformar espacios y generar progreso. Por ello, nos esforzamos en ser un aliado de confianza, proporcionando productos que contribuyan al éxito de proyectos de todos los tamaños.",
    "Con una visión enfocada en el crecimiento y el desarrollo del país, AMERCANS FINEX continúa fortaleciendo su presencia en Bolivia, ofreciendo soluciones eficientes, atención profesional y el respaldo necesario para construir con seguridad y confianza.",
  ],
};

// Navegación principal del sitio público.
// `clave` identifica el icono que dibuja panel-navegacion.js.
export const NAVEGACION_PRINCIPAL = [
  { clave: "inicio", etiqueta: "Inicio", href: "/" },
  { clave: "productos", etiqueta: "Productos", href: "/productos" },
  { clave: "reserva", etiqueta: "Mi reserva", href: "/reserva" },
  { clave: "reserva", etiqueta: "Consultar Reserva", href: "/rastreo" },
  { clave: "sucursales", etiqueta: "Sucursales", href: "/#sucursales" },
  { clave: "contacto", etiqueta: "Contacto", href: "/#contacto" },
];
