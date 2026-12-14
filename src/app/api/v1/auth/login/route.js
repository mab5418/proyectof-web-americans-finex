import { controlador, ErrorApi } from "@/server/api/errores.js";
import { leerJson, datosDeNavegador, detallesDeZod } from "@/server/api/seguridad.js";
import { esquemaLogin } from "@/server/validations/auth.js";
import { autenticarUsuario, serializarUsuario } from "@/server/services/usuarios.service.js";
import { crearSesion, cabeceraCookieSesion } from "@/server/auth/sesiones.js";

export const POST = controlador(async (request) => {
  const cuerpo = await leerJson(request);

  const validado = esquemaLogin.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de inicio de sesión inválidos.", 400, detallesDeZod(validado));
  }

  // El servicio devuelve el mismo error para credenciales inválidas sin
  // confirmar al cliente si el correo está registrado.
  const usuario = await autenticarUsuario(validado.data.email, validado.data.contrasena);
  const { token, expiraEn } = await crearSesion(usuario.id, datosDeNavegador(request));

  return Response.json(
    { data: serializarUsuario(usuario) },
    { headers: { "Set-Cookie": cabeceraCookieSesion(token, expiraEn) } },
  );
});
