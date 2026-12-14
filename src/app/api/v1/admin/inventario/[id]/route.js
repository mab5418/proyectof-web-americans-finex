import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaAjusteInventario } from "@/server/validations/admin.js";
import { obtenerInventarioPorId, serializarInventario, ajustarStockMinimo } from "@/server/services/inventario.service.js";

export const GET = controlador(async (request, { params }) => {
  await adminRequerido(request);
  const { id } = await params;
  return ok(serializarInventario(await obtenerInventarioPorId(id)));
});

export const PATCH = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { id } = await params;

  const cuerpo = await leerJson(request);
  const validado = esquemaAjusteInventario.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos del ajuste inválidos.", 400, detallesDeZod(validado));
  }

  return ok(serializarInventario(await ajustarStockMinimo(id, validado.data, usuario)));
});
