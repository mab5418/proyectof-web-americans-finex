// Códigos públicos y slugs.
//
// Los códigos de reserva/venta son aleatorios y de alta entropía para que nadie
// pueda adivinar el código de seguimiento de otra persona.

import { createHash, randomBytes, randomInt } from "node:crypto";

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin caracteres confusos (0/O, 1/I)

function aleatorio(longitud) {
  let resultado = "";
  for (let i = 0; i < longitud; i += 1) {
    resultado += ALFABETO[randomInt(ALFABETO.length)];
  }
  return resultado;
}

// Genera un código público no correlativo, por ejemplo "AF-7KQ2X9P".
export function generarCodigoPublico(separador = "-") {
  return `AF${separador}${aleatorio(8)}`;
}

// Genera un token opaco de alta entropía (para sesiones e invitaciones).
export function generarToken() {
  return randomBytes(32).toString("base64url");
}

// Hash SHA-256 de un token. En la base de datos solo se guarda este hash.
export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

// Convierte texto en un slug amigable para URLs: "Acero Galvanizado" -> "acero-galvanizado".
export function crearSlug(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita tildes
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Normaliza un correo electrónico (minúsculas y sin espacios).
export function normalizarEmail(email) {
  return String(email).trim().toLowerCase();
}
