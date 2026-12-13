// Cifrado de contraseñas con scrypt, sal aleatoria y comparación segura.
//
// Regla del plan: "Contraseñas mediante scrypt, sal aleatoria y comparación
// segura". Nunca se guarda la contraseña en claro; solo su hash derivado.

import { randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(_scrypt);
const LONGITUD_CLAVE = 64;

// Devuelve "scrypt:<sal>:<clave>" en base64url.
export async function cifrarContrasena(contrasena) {
  const sal = randomBytes(16);
  const clave = await scrypt(contrasena, sal, LONGITUD_CLAVE);
  return `scrypt:${sal.toString("base64url")}:${clave.toString("base64url")}`;
}

// Comprueba si la contraseña coincide con el hash almacenado.
// Devuelve false (nunca lanza) si el formato no es el esperado.
export async function verificarContrasena(contrasena, almacenado) {
  try {
    const partes = String(almacenado).split(":");
    if (partes.length !== 3 || partes[0] !== "scrypt") return false;

    const sal = Buffer.from(partes[1], "base64url");
    const esperada = Buffer.from(partes[2], "base64url");
    const calculada = await scrypt(contrasena, sal, esperada.length);

    return timingSafeEqual(calculada, esperada);
  } catch {
    return false;
  }
}
