// Comprobación de autenticación, rol y sucursal.
//
// Cada API protegida vuelve a comprobar rol, estado y sucursal. El diseño
// visual de una página nunca es la única barrera de seguridad.

import { redirect } from "next/navigation";

import { ErrorApi } from "../api/errores.js";
import { buscarSesionValida, leerTokenDeRequest, usuarioDeSesion } from "./sesiones.js";
import { RolUsuario, EstadoUsuario } from "../../lib/constantes.js";

// Requiere una sesión válida. Devuelve { sesion, usuario, token }.
export async function sesionRequerida(request) {
  const token = leerTokenDeRequest(request);

  if (!token) {
    throw new ErrorApi("NO_AUTENTICADO", "Debe iniciar sesión.", 401);
  }

  const sesion = await buscarSesionValida(token);

  if (!sesion) {
    throw new ErrorApi("SESION_INVALIDA", "La sesión expiró o no es válida.", 401);
  }

  if (sesion.usuario.estado !== EstadoUsuario.ACTIVO) {
    throw new ErrorApi("CUENTA_DESACTIVADA", "La cuenta está desactivada.", 403);
  }

  return { sesion, usuario: sesion.usuario, token };
}

// Requiere rol de administrador.
export async function adminRequerido(request) {
  const contexto = await sesionRequerida(request);

  if (contexto.usuario.rol !== RolUsuario.ADMIN) {
    throw new ErrorApi("PROHIBIDO", "Se requieren permisos de administrador.", 403);
  }

  return contexto;
}

// Requiere rol de vendedor con sucursal asignada.
export async function vendedorRequerido(request) {
  const contexto = await sesionRequerida(request);

  if (contexto.usuario.rol !== RolUsuario.VENDEDOR) {
    throw new ErrorApi("PROHIBIDO", "Se requieren permisos de vendedor.", 403);
  }

  if (!contexto.usuario.sucursalId) {
    throw new ErrorApi("SIN_SUCURSAL", "El vendedor no tiene una sucursal asignada.", 403);
  }

  return contexto;
}

// Impide que un vendedor acceda a una sucursal distinta de la suya.
// Los administradores pueden operar cualquier sucursal.
export function asegurarSucursal(usuario, sucursalId) {
  if (usuario.rol === RolUsuario.ADMIN) return;

  if (!sucursalId || usuario.sucursalId !== sucursalId) {
    throw new ErrorApi("PROHIBIDO", "No tiene acceso a esta sucursal.", 403);
  }
}

// --- Protección de páginas (Server Components) -----------------------------

// Debe llamarse al inicio de cada página del panel, antes de consultar datos:
// leer la cookie hace la ruta dinámica (nunca se prerrenderiza con datos
// privados) y el redirect impide renderizar contenido sin autorización.
export async function requerirUsuarioEnPagina(rol) {
  const usuario = await usuarioDeSesion();
  if (!usuario) redirect("/login");

  if (rol && usuario.rol !== rol) {
    redirect(usuario.rol === RolUsuario.ADMIN ? "/admin" : "/vendedor");
  }

  return usuario;
}

export function requerirAdminEnPagina() {
  return requerirUsuarioEnPagina(RolUsuario.ADMIN);
}

export function requerirVendedorEnPagina() {
  return requerirUsuarioEnPagina(RolUsuario.VENDEDOR);
}
