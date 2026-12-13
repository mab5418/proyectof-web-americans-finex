// Validación de autenticación (login y registro por invitación).

import { z } from "zod";

export const esquemaLogin = z.object({
  email: z.email("Correo inválido."),
  contrasena: z.string().min(1, "La contraseña es obligatoria."),
});

export const esquemaRegistro = z.object({
  token: z.string().min(1, "La invitación es obligatoria."),
  nombre: z.string().min(2, "El nombre es obligatorio.").max(120),
  contrasena: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(200),
  telefono: z.string().max(30).optional().nullable(),
});
