import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok, creado } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaCrearVendedor } from "@/server/validations/admin.js";
import { listarVendedores, crearVendedor } from "@/server/services/usuarios.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  return ok(await listarVendedores());
});

export const POST = controlador(async (request) => {
  await adminRequerido(request);
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  const validado = esquemaCrearVendedor.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos del vendedor inválidos.", 400, detallesDeZod(validado));
  }

  return creado(await crearVendedor(validado.data));
});
