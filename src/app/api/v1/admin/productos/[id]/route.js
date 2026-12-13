import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok, sinContenido } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaActualizarProducto } from "@/server/validations/productos.js";
import {
  obtenerProductoPorId,
  actualizarProducto,
  eliminarProducto,
} from "@/server/services/productos.service.js";

export const GET = controlador(async (request, { params }) => {
  await adminRequerido(request);
  const { id } = await params;
  return ok(await obtenerProductoPorId(id));
});

export const PATCH = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { id } = await params;

  const cuerpo = await leerJson(request);
  const validado = esquemaActualizarProducto.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos del producto inválidos.", 400, detallesDeZod(validado));
  }

  return ok(await actualizarProducto(id, validado.data, usuario.id));
});

export const DELETE = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { id } = await params;

  await eliminarProducto(id, usuario.id);
  return sinContenido();
});
