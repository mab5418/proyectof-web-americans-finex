import { controlador, ErrorApi } from "@/server/api/errores.js";
import { leerJson, datosDeNavegador, detallesDeZod } from "@/server/api/seguridad.js";
import { esquemaRegistro } from "@/server/validations/auth.js";
import { consumirInvitacion } from "@/server/services/usuarios.service.js";
import { crearSesion, cabeceraCookieSesion } from "@/server/auth/sesiones.js";

export const POST = controlador(async (request) => {
  const cuerpo = await leerJson(request);

  const validado = esquemaRegistro.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de registro inválidos.", 400, detallesDeZod(validado));
  }

  const usuario = await consumirInvitacion(validado.data.token, {
    nombre: validado.data.nombre,
    contrasena: validado.data.contrasena,
    telefono: validado.data.telefono,
  });

  const { token, expiraEn } = await crearSesion(usuario.id, datosDeNavegador(request));

  return Response.json(
    { data: usuario },
    { status: 201, headers: { "Set-Cookie": cabeceraCookieSesion(token, expiraEn) } },
  );
});
