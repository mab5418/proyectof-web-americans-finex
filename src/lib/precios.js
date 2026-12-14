// Precio único del producto.
//
// Cada producto tiene un solo precio. El servidor siempre recalcula el precio
// y los totales con este valor; nunca acepta totales enviados por el navegador.

import { dinero, multiplicar } from "./dinero.js";
import { TipoPrecio } from "./constantes.js";

// Devuelve el precio unitario del producto y el tipo histórico (siempre MENOR)
// que conservan las líneas de reservas y ventas ya registradas.
export function precioAplicable(precio) {
  return {
    tipoPrecio: TipoPrecio.MENOR,
    precioUnitario: dinero(precio ?? 0),
  };
}

// Calcula el subtotal de una línea (precio unitario x cantidad).
export function subtotalLinea(precioUnitario, cantidad) {
  return multiplicar(precioUnitario, cantidad);
}
