// Validación de autenticación (login y registro por invitación).

import { z } from "zod";

import {
  campoContrasena,
  campoEmail,
  campoNombre,
  campoTelefonoOpcional,
} from "./comunes.js";

export const esquemaLogin = z.object({
  email: campoEmail(),
  contrasena: z.string().min(1, "La contraseña es obligatoria."),
});

export const esquemaRegistro = z.object({
  token: z.string().min(1, "La invitación es obligatoria."),
  nombre: campoNombre(),
  contrasena: campoContrasena(),
  telefono: campoTelefonoOpcional(),
});
