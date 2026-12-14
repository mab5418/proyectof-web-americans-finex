import { controlador, ErrorApi } from "@/server/api/errores.js";
import { ok, creado } from "@/server/api/respuestas.js";
import {
  leerJson,
  verificarOrigen,
  detallesDeZod,
  origenDePeticion,
} from "@/server/api/seguridad.js";
import { adminRequerido } from "@/server/auth/permisos.js";
import { esquemaCrearInvitacion } from "@/server/validations/admin.js";
import { listarInvitaciones, crearInvitacion } from "@/server/services/usuarios.service.js";
import { enviarCorreoInvitacion } from "@/server/services/email.service.js";

export const GET = controlador(async (request) => {
  await adminRequerido(request);
  return ok(await listarInvitaciones());
});

export const POST = controlador(async (request) => {
  const { usuario } = await adminRequerido(request);
  verificarOrigen(request);

  const cuerpo = await leerJson(request);
  const validado = esquemaCrearInvitacion.safeParse(cuerpo);
  if (!validado.success) {
    throw new ErrorApi("VALIDACION", "Datos de la invitación inválidos.", 400, detallesDeZod(validado));
  }

  const invitacion = await crearInvitacion(
    validado.data,
    usuario.id,
    origenDePeticion(request),
  );

  // El correo se envía automáticamente; si Resend no está configurado, el
  // enlace sigue disponible para copiarlo manualmente.
  const correo = await enviarCorreoInvitacion({
    para: invitacion.email,
    enlace: invitacion.enlace,
    expiraEn: invitacion.expiraEn,
  });

  return creado({ ...invitacion, correo });
});
