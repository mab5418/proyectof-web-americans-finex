import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { listarCategoriasActivas } from "@/server/services/categorias.service.js";

export const GET = controlador(async () => {
  return ok(await listarCategoriasActivas());
});
