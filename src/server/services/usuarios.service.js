// Servicio de usuarios, autenticación e invitaciones.

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import { cifrarContrasena, verificarContrasena } from "../auth/hash.js";
import { generarToken, hashToken, normalizarEmail } from "../../lib/codigos.js";
import { DURACION_INVITACION_MS, RolUsuario, EstadoUsuario } from "../../lib/constantes.js";

const SELECCION_SUCURSAL = { id: true, nombre: true, slug: true };
const HASH_CONTRASENA_INEXISTENTE =
  "scrypt:YWYtbG9naW4tZHVtbXktc2FsdA:67pZcO7NTTRdEkPhdi7HA7D4n7fwz-TpL1tz2uM_QgVTYPcG-i1K7ggUdoKkxSXkinkdTcx1Qpgi7opRdaETFg";
const MENSAJE_CREDENCIALES_INVALIDAS = "Correo o contraseña incorrectos.";

export function serializarUsuario(u) {
  return {
    id: u.id,
    nombre: u.nombre,
    email: u.email,
    telefono: u.telefono,
    rol: u.rol,
    estado: u.estado,
    sucursalId: u.sucursalId,
    sucursal: u.sucursal ? { id: u.sucursal.id, nombre: u.sucursal.nombre, slug: u.sucursal.slug } : undefined,
    ultimoAccesoEn: u.ultimoAccesoEn,
    creadaEn: u.creadaEn,
  };
}

// Verifica credenciales y estado. Los errores no revelan si el correo existe.
export async function autenticarUsuario(email, contrasena) {
  const usuario = await db.usuario.findUnique({ where: { email: normalizarEmail(email) } });

  if (!usuario) {
    // Ejecuta el mismo KDF que para una contraseña incorrecta y reduce la
    // diferencia temporal entre una cuenta inexistente y una existente.
    await verificarContrasena(contrasena, HASH_CONTRASENA_INEXISTENTE);
    throw new ErrorApi("CREDENCIALES_INVALIDAS", MENSAJE_CREDENCIALES_INVALIDAS, 401);
  }

  const valida = await verificarContrasena(contrasena, usuario.passwordHash);
  if (!valida || usuario.estado !== EstadoUsuario.ACTIVO) {
    throw new ErrorApi("CREDENCIALES_INVALIDAS", MENSAJE_CREDENCIALES_INVALIDAS, 401);
  }

  await db.usuario.update({ where: { id: usuario.id }, data: { ultimoAccesoEn: new Date() } });
  return usuario;
}

export async function listarVendedores() {
  const vendedores = await db.usuario.findMany({
    where: { rol: RolUsuario.VENDEDOR },
    include: { sucursal: { select: SELECCION_SUCURSAL } },
    orderBy: { nombre: "asc" },
  });

  return vendedores.map(serializarUsuario);
}

export async function obtenerUsuarioPorId(id) {
  const usuario = await db.usuario.findUnique({
    where: { id },
    include: { sucursal: { select: SELECCION_SUCURSAL } },
  });

  if (!usuario) throw new ErrorApi("NO_ENCONTRADO", "El usuario no existe.", 404);
  return usuario;
}

export async function crearVendedor(datos) {
  const email = normalizarEmail(datos.email);
  const existente = await db.usuario.findUnique({ where: { email } });
  if (existente) throw new ErrorApi("DUPLICADO", "Ya existe un usuario con ese correo.", 409);
  if (!datos.contrasena) {
    throw new ErrorApi(
      "VALIDACION",
      "La contraseña es obligatoria para crear un vendedor.",
      400,
      [{ campo: "contrasena", mensaje: "Escribe una contraseña segura." }],
    );
  }

  const passwordHash = await cifrarContrasena(datos.contrasena);

  const vendedor = await db.usuario.create({
    data: {
      nombre: datos.nombre,
      email,
      passwordHash,
      telefono: datos.telefono || null,
      rol: RolUsuario.VENDEDOR,
      sucursalId: datos.sucursalId,
    },
    include: { sucursal: { select: SELECCION_SUCURSAL } },
  });

  return serializarUsuario(vendedor);
}

export async function actualizarVendedor(id, datos) {
  const vendedor = await obtenerUsuarioPorId(id);
  if (vendedor.rol !== RolUsuario.VENDEDOR) {
    throw new ErrorApi("RECURSO_INVALIDO", "El recurso indicado no es un vendedor.", 400);
  }

  const data = {};
  if (datos.nombre !== undefined) data.nombre = datos.nombre;
  if (datos.telefono !== undefined) data.telefono = datos.telefono || null;
  if (datos.sucursalId !== undefined) data.sucursalId = datos.sucursalId;
  if (datos.estado !== undefined) data.estado = datos.estado;
  if (datos.contrasena !== undefined) data.passwordHash = await cifrarContrasena(datos.contrasena);

  const actualizado = await db.usuario.update({
    where: { id },
    data,
    include: { sucursal: { select: SELECCION_SUCURSAL } },
  });

  return serializarUsuario(actualizado);
}

// Crea una invitación para que un vendedor se registre sin que el navegador
// manipule su rol o sucursal. La vigencia es de exactamente 24 horas desde su
// creación (timestamps en UTC).
export async function crearInvitacion(datos, adminId, origen) {
  const email = normalizarEmail(datos.email);
  const token = generarToken();
  const expiraEn = new Date(Date.now() + DURACION_INVITACION_MS);

  const invitacion = await db.invitacionUsuario.create({
    data: {
      email,
      rol: datos.rol,
      sucursalId: datos.sucursalId,
      tokenHash: hashToken(token),
      invitadoPorId: adminId,
      expiraEn,
    },
  });

  const base = String(origen || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  if (!base) {
    throw new ErrorApi(
      "ORIGEN_NO_DISPONIBLE",
      "No se pudo determinar la dirección del sitio para el enlace de invitación.",
      500,
    );
  }

  return {
    id: invitacion.id,
    email,
    rol: invitacion.rol,
    sucursalId: invitacion.sucursalId,
    expiraEn,
    token,
    enlace: `${base}/login?invitacion=${encodeURIComponent(token)}`,
  };
}

export async function listarInvitaciones() {
  const invitaciones = await db.invitacionUsuario.findMany({
    include: { sucursal: { select: { id: true, nombre: true } } },
    orderBy: { creadaEn: "desc" },
  });

  const ahora = Date.now();

  return invitaciones.map((i) => ({
    id: i.id,
    email: i.email,
    rol: i.rol,
    sucursalId: i.sucursalId,
    sucursal: i.sucursal ? { id: i.sucursal.id, nombre: i.sucursal.nombre } : undefined,
    expiraEn: i.expiraEn,
    usadaEn: i.usadaEn,
    expirada: !i.usadaEn && i.expiraEn.getTime() <= ahora,
    creadaEn: i.creadaEn,
  }));
}

// Consume una invitación y crea el usuario (rol y sucursal salen de la
// invitación, nunca de datos manipulables del navegador).
export async function consumirInvitacion(token, { nombre, contrasena, telefono }) {
  const invitacion = await db.invitacionUsuario.findUnique({
    where: { tokenHash: hashToken(token) },
  });

  if (!invitacion) throw new ErrorApi("INVITACION_INVALIDA", "La invitación no es válida.", 403);
  if (invitacion.usadaEn) throw new ErrorApi("INVITACION_USADA", "La invitación ya fue utilizada.", 403);
  if (invitacion.expiraEn.getTime() <= Date.now()) {
    throw new ErrorApi("INVITACION_EXPIRADA", "La invitación expiró.", 403);
  }

  const email = normalizarEmail(invitacion.email);
  const existente = await db.usuario.findUnique({ where: { email } });
  if (existente) throw new ErrorApi("DUPLICADO", "Ya existe un usuario con ese correo.", 409);

  const passwordHash = await cifrarContrasena(contrasena);

  const usuario = await db.usuario.create({
    data: {
      nombre,
      email,
      passwordHash,
      telefono: telefono || null,
      rol: invitacion.rol,
      sucursalId: invitacion.sucursalId,
    },
    include: { sucursal: { select: SELECCION_SUCURSAL } },
  });

  await db.invitacionUsuario.update({
    where: { id: invitacion.id },
    data: { usadaEn: new Date() },
  });

  return serializarUsuario(usuario);
}
