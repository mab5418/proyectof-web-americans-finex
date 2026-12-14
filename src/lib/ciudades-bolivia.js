// Ciudades de Bolivia habilitadas para las sucursales.
// Deben coincidir exactamente con el selector del panel administrativo y con
// la validación del servidor.

export const CIUDADES_BOLIVIA = Object.freeze([
  "La Paz",
  "El Alto",
  "Santa Cruz de la Sierra",
  "Cochabamba",
  "Sucre",
  "Oruro",
  "Potosí",
  "Tarija",
  "Trinidad",
  "Cobija",
]);

export function esCiudadBolivia(valor) {
  return CIUDADES_BOLIVIA.includes(String(valor ?? "").trim());
}
