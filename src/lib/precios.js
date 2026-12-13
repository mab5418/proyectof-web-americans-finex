// Regla de precios por línea de producto.
//
// Regla de negocio 1 del plan:
//   - Si cantidad >= producto.cantidadMinimaMayor -> se aplica precioMayor.
//   - En caso contrario -> se aplica precioMenor.
// El interruptor Por Menor / Por Mayor de la interfaz SOLO cambia la
// visualización; el servidor siempre recalcula aquí el precio real.

import { dinero, multiplicar } from "./dinero.js";
import { TipoPrecio } from "./constantes.js";

// Devuelve el tipo de precio y el precio unitario aplicable a una cantidad.
export function precioAplicable({ cantidad, precioMenor, precioMayor, cantidadMinimaMayor }) {
  const unidades = Number(cantidad);
  const minimoMayor = Number(cantidadMinimaMayor ?? 1);

  if (minimoMayor > 0 && unidades >= minimoMayor) {
    return {
      tipoPrecio: TipoPrecio.MAYOR,
      precioUnitario: dinero(precioMayor),
    };
  }

  return {
    tipoPrecio: TipoPrecio.MENOR,
    precioUnitario: dinero(precioMenor),
  };
}

// Calcula el subtotal de una línea (precio unitario x cantidad).
export function subtotalLinea(precioUnitario, cantidad) {
  return multiplicar(precioUnitario, cantidad);
}
