// Cálculos monetarios exactos con Decimal.js.
//
// El dinero nunca se manipula con números de punto flotante (que redondean de
// forma imprecisa). Aquí se centraliza toda la aritmética con BOB usando
// Decimal.js, con 2 decimales.

import Decimal from "decimal.js";

// Cantidad de decimales de la moneda (NUMERIC(12,2)).
export const DECIMALES = 2;

// Convierte cualquier valor monetario en un objeto Decimal.
export function dinero(valor) {
  if (valor instanceof Decimal) return valor;
  return new Decimal(valor ?? 0);
}

// Suma dos o más valores monetarios.
export function sumar(...valores) {
  return valores.reduce((acumulado, valor) => acumulado.plus(dinero(valor)), new Decimal(0));
}

// Resta b de a.
export function restar(a, b) {
  return dinero(a).minus(dinero(b));
}

// Multiplica un valor monetario por una cantidad entera.
export function multiplicar(valor, cantidad) {
  return dinero(valor).times(cantidad);
}

// Redondea a dos decimales y devuelve texto sin notación científica.
export function aTexto(valor) {
  return dinero(valor).toFixed(DECIMALES);
}

// Devuelve el número JS (solo para usos que no requieran exactitud).
export function aNumero(valor) {
  return dinero(valor).toNumber();
}

// Comprueba si un valor representa una moneda válida (>= 0 y hasta 2 decimales).
export function esMonedaValida(valor) {
  try {
    const d = dinero(valor);
    return d.isFinite() && d.gte(0) && d.decimalPlaces() <= DECIMALES;
  } catch {
    return false;
  }
}
