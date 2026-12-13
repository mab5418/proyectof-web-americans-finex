import { controlador } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { firmarSubida } from "@/server/services/cloudinary.service.js";

export const POST = controlador(async (request) => {
  await adminRequerido(request);
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  return ok(firmarSubida(cuerpo ?? {}));
});
