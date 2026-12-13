import { controlador, ErrorApi } from "@/server/api/errores.js";
import { lista, creado } from "@/server/api/respuestas.js";
import { leerJson, verificarOrigen, detallesDeZod } from "@/server/api/seguridad.js";
import { vendedorRequerido } from "@/server/auth/permisos.js";
import { esquemaVentaMostrador, esquemaConfirmarReserva } from "@/server/validations/ventas.js";
import { listarVentas, crearVentaMostrador, confirmarReserva } from "@/server/services/ventas.service.js";

export const GET = controlador(async (request) => {
  const { usuario } = await vendedorRequerido(request);
  const params = request.nextUrl.searchParams;

  const resultado = await listarVentas({
    sucursalId: usuario.sucursalId,
    vendedorId: params.get("vendedorId") ?? undefined,
    desde: params.get("desde") ?? undefined,
    hasta: params.get("hasta") ?? undefined,
    pagina: params.get("pagina") ?? 1,
    limite: params.get("limite") ?? 20,
  });

  return lista(resultado.data, resultado.meta);
});

export const POST = controlador(async (request) => {
  verificarOrigen(request);
  const { usuario } = await vendedorRequerido(request);
  const cuerpo = await leerJson(request);

  // Si trae reservaId, es una confirmación de reserva.
  if (cuerpo.reservaId) {
    const validado = esquemaConfirmarReserva.safeParse(cuerpo);
    if (!validado.success) {
      throw new ErrorApi("VALIDACION", "Datos de confirmación inválidos.", 400, detallesDeZod(validado));
    }
    return creado(await confirmarReserva(validado.data.reservaId, validado.data.metodoPago, usuario));
  }

  const validado = esquemaVentaMostrador.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la venta inválidos.", 400, detallesDeZod(validado));
  }

  return creado(await crearVentaMostrador(validado.data, usuario));
});
