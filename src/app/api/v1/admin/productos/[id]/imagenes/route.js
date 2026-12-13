import { controlador, ErrorApi } from "@/server/api/errores.js";
import { creado } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaImagenProducto } from "@/server/validations/admin.js";
import { agregarImagenProducto } from "@/server/services/productos.service.js";

export const POST = controlador(async (request, { params }) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);
  const { id } = await params;

  const cuerpo = await leerJson(request);
  const validado = esquemaImagenProducto.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la imagen inválidos.", 400, detallesDeZod(validado));
  }

  return creado(await agregarImagenProducto(id, validado.data, usuario.id));
});
