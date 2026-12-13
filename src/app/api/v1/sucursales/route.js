import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { listarSucursalesActivas } from "@/server/services/sucursales.service.js";

export const GET = controlador(async () => {
  return ok(await listarSucursalesActivas());
});
