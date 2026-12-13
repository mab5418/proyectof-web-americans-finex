import { controlador } from "@/server/api/errores.js";
import { ok, sinContenido } from "@/server/api/respuestas.js";
import { verificarOrigen } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import {
  eliminarImagenProducto,
  establecerImagenPrincipal,
} from "@/server/services/productos.service.js";

export const PATCH = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { id, imagenId } = await params;

  return ok(await establecerImagenPrincipal(imagenId, id, usuario.id));
});

export const DELETE = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { imagenId } = await params;

  await eliminarImagenProducto(imagenId, usuario.id);
  return sinContenido();
});
