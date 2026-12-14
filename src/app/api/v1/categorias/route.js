import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok, creado } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaCrearCategoria } from "@/server/validations/admin.js";
import { listarCategoriasActivas, crearCategoria } from "@/server/services/categorias.service.js";

export const GET = controlador(async () => {
  return ok(await listarCategoriasActivas());
});

export const POST = controlador(async (request) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  const validado = esquemaCrearCategoria.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la categoría inválidos.", 400, detallesDeZod(validado));
  }

  return creado(await crearCategoria(validado.data, usuario.id));
});
