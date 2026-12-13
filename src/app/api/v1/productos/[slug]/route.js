import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { obtenerProductoPorSlug } from "@/server/services/productos.service.js";

export const GET = controlador(async (_request, { params }) => {
  const { slug } = await params;
  return ok(await obtenerProductoPorSlug(slug));
});
