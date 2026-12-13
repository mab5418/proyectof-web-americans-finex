import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaActualizarSucursal } from "@/server/validations/admin.js";
import {
  obtenerSucursalPorId,
  actualizarSucursal,
  serializarSucursal,
} from "@/server/services/sucursales.service.js";

export const GET = controlador(async (request, { params }) => {
  await adminRequerido(request);
  const { id } = await params;
  return ok(serializarSucursal(await obtenerSucursalPorId(id)));
});

export const PATCH = controlador(async (request, { params }) => {
  await adminRequerido(request);
  verificarOrigen(request);
  const { id } = await params;

  const cuerpo = await leerJson(request);
  const validado = esquemaActualizarSucursal.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la sucursal inválidos.", 400, detallesDeZod(validado));
  }

  return ok(serializarSucursal(await actualizarSucursal(id, validado.data)));
});
