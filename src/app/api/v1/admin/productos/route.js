import { controlador, ErrorApi } from "@/server/api/errores.js";
import { lista, creado } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaCrearProducto } from "@/server/validations/productos.js";
import { listarProductos, crearProducto } from "@/server/services/productos.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarProductos({
    q: params.get("q") ?? undefined,
    categoria: params.get("categoria") ?? undefined,
    sucursal: params.get("sucursal") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
    soloActivos: false,
  });

  return lista(resultado.data, resultado.meta);
});

export const POST = controlador(async (request) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  const validado = esquemaCrearProducto.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos del producto inválidos.", 400, detallesDeZod(validado));
  }

  return creado(await crearProducto(validado.data, usuario.id));
});
