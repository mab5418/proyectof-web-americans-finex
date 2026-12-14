// Constantes y enumeraciones compartidas del sistema.
// Los valores de texto deben coincidir exactamente con los enums de Prisma.

export const RolUsuario = Object.freeze({
  ADMIN: "ADMIN",
  VENDEDOR: "VENDEDOR",
});

export const EstadoUsuario = Object.freeze({
  ACTIVO: "ACTIVO",
  DESACTIVADO: "DESACTIVADO",
});

export const TipoPrecio = Object.freeze({
  MENOR: "MENOR",
  MAYOR: "MAYOR",
});

export const EstadoReserva = Object.freeze({
  PENDIENTE: "PENDIENTE",
  LISTA_ENTREGA: "LISTA_ENTREGA",
  COMPLETADA: "COMPLETADA",
  CANCELADA: "CANCELADA",
});

export const OrigenVenta = Object.freeze({
  RESERVA: "RESERVA",
  MOSTRADOR: "MOSTRADOR",
});

export const MetodoPago = Object.freeze({
  EFECTIVO: "EFECTIVO",
  QR: "QR",
  OTRO: "OTRO",
});

export const TipoMovimientoInventario = Object.freeze({
  ENTRADA: "ENTRADA",
  AJUSTE: "AJUSTE",
  RESERVA: "RESERVA",
  LIBERACION_RESERVA: "LIBERACION_RESERVA",
  VENTA: "VENTA",
});

export const TipoNotificacion = Object.freeze({
  STOCK_BAJO: "STOCK_BAJO",
  STOCK_AGOTADO: "STOCK_AGOTADO",
  RESERVA_NUEVA: "RESERVA_NUEVA",
});

export const PrioridadNotificacion = Object.freeze({
  ALTA: "ALTA",
  MEDIA: "MEDIA",
  BAJA: "BAJA",
});

// Sesiones opacas.
export const NOMBRE_COOKIE_SESION = "af_sesion";
export const DURACION_SESION_SEG = 60 * 60 * 24 * 7; // 7 días
export const DURACION_SESION_MS = DURACION_SESION_SEG * 1000;

// Invitaciones: vigencia exacta de 24 horas (se comparan timestamps en UTC).
export const DURACION_INVITACION_MS = 1000 * 60 * 60 * 24; // 24 horas

// Moneda y negocio.
export const MONEDA = "BOB";
export const WHATSAPP_NUMERO = "59163060056";
export const WHATSAPP_ENLACE_BASE = `https://wa.me/${WHATSAPP_NUMERO}`;

// Unidades exactas permitidas en un producto.
export const UNIDADES_PRODUCTO = Object.freeze(["Pza", "rollo", "caja", "docena", "unidad"]);

// Transiciones válidas del estado de una reserva.
export const TRANSICIONES_RESERVA = Object.freeze({
  [EstadoReserva.PENDIENTE]: [EstadoReserva.LISTA_ENTREGA, EstadoReserva.CANCELADA, EstadoReserva.COMPLETADA],
  [EstadoReserva.LISTA_ENTREGA]: [EstadoReserva.CANCELADA, EstadoReserva.COMPLETADA],
  [EstadoReserva.COMPLETADA]: [],
  [EstadoReserva.CANCELADA]: [],
});
