// Construcción de mensajes y enlaces de WhatsApp.
//
// El enlace internacional oficial es https://wa.me/59163060056 (número 63060056).

import { WHATSAPP_ENLACE_BASE } from "./constantes.js";
import { aTexto } from "./dinero.js";

// Construye un enlace wa.me con un mensaje pre-cargado.
export function enlaceWhatsApp(mensaje) {
  return `${WHATSAPP_ENLACE_BASE}?text=${encodeURIComponent(mensaje)}`;
}

// Mensaje de confirmación de una reserva: productos, cantidades, total,
// sucursal y código.
export function mensajeReserva(reserva) {
  const lineas = [`¡Hola AMERICANS FINEX! Quiero confirmar mi reserva:`, ""];
  lineas.push(`Código: ${reserva.codigo}`);
  lineas.push(`Sucursal: ${reserva.sucursal?.nombre ?? ""}`);
  lineas.push("");
  lineas.push("Productos:");

  for (const item of reserva.items ?? []) {
    lineas.push(`- ${item.productoNombre} x ${item.cantidad} = Bs ${aTexto(item.subtotal)}`);
  }

  lineas.push("");
  lineas.push(`Total: Bs ${aTexto(reserva.total)}`);
  return lineas.join("\n");
}
