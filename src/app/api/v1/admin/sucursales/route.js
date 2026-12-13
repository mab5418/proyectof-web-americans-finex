import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok, creado } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaCrearSucursal } from "@/server/validations/admin.js";
import {
  listarSucursales,
  crearSucursal,
  serializarSucursal,
} from "@/server/services/sucursales.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  return ok(await listarSucursales());
});

export const POST = controlador(async (request) => {
  await adminRequerido(request);
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  const validado = esquemaCrearSucursal.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la sucursal inválidos.", 400, detallesDeZod(validado));
  }

  return creado(serializarSucursal(await crearSucursal(validado.data)));
});
