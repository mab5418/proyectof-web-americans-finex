// Sesiones opacas en PostgreSQL.
//
// - El token aleatorio viaja en una cookie HttpOnly/Secure/SameSite=Lax.
// - En la base de datos se guarda únicamente el hash (SHA-256) del token.
// - La sesión expira y puede eliminarse para cerrar accesos de inmediato.

import { db } from "../db/prisma.js";
import { generarToken, hashToken } from "../../lib/codigos.js";
import { DURACION_SESION_MS, NOMBRE_COOKIE_SESION } from "../../lib/constantes.js";

// Opciones de la cookie de sesión.
export function opcionesCookieSesion(expiracion) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiracion,
  };
}

// Crea una sesión y devuelve el token en claro (para fijarlo en la cookie).
export async function crearSesion(usuarioId, { navegador, ip } = {}) {
  const token = generarToken();
  const expiraEn = new Date(Date.now() + DURACION_SESION_MS);

  await db.sesion.create({
    data: {
      usuarioId,
      tokenHash: hashToken(token),
      expiraEn,
      navegador,
      ip,
    },
  });

  return { token, expiraEn };
}

// Busca una sesión válida por token (incluye al usuario). Null si no existe o expiró.
export async function buscarSesionValida(token) {
  if (!token) return null;

  const sesion = await db.sesion.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { usuario: true },
  });

  if (!sesion) return null;

  if (sesion.expiraEn.getTime() <= Date.now()) {
    await db.sesion.delete({ where: { id: sesion.id } }).catch(() => {});
    return null;
  }

  return sesion;
}

// Elimina una sesión por token (cierre de sesión).
export async function eliminarSesion(token) {
  if (!token) return;
  await db.sesion.deleteMany({ where: { tokenHash: hashToken(token) } });
}

// Lee el token de sesión de la cookie de la petición.
export function leerTokenDeRequest(request) {
  return request.cookies.get(NOMBRE_COOKIE_SESION)?.value ?? null;
}

// Cabecera "Set-Cookie" para fijar la cookie de sesión en la respuesta.
export function cabeceraCookieSesion(token, expiraEn) {
  const opciones = opcionesCookieSesion(expiraEn);
  const partes = [
    `${NOMBRE_COOKIE_SESION}=${token}`,
    "Path=/",
    "HttpOnly",
    `SameSite=${opciones.sameSite}`,
  ];
  if (opciones.secure) partes.push("Secure");
  partes.push(`Expires=${expiraEn.toUTCString()}`);
  return partes.join("; ");
}

// Cabecera "Set-Cookie" para eliminar la cookie de sesión.
export function cabeceraEliminarCookieSesion() {
  return `${NOMBRE_COOKIE_SESION}=; Path=/; HttpOnly; SameSite=lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}
