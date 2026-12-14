// Utilidades de seguridad y lectura de peticiones.

import { ErrorApi } from "./errores.js";

// Lee y valida el cuerpo JSON de la petición.
export async function leerJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ErrorApi("JSON_INVALIDO", "El cuerpo de la petición debe ser JSON válido.", 400);
  }
}

// Comprueba el origen de la petición para reducir riesgos CSRF.
// Solo se aplica cuando el cliente envía el encabezado Origin; las peticiones
// sin Origin (cURL, pruebas) no se rechazan automáticamente.
export function verificarOrigen(request) {
  const origen = request.headers.get("origin");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!origen || !appUrl) return;

  if (origen !== appUrl) {
    throw new ErrorApi("ORIGEN_INVALIDO", "Origen de la petición no permitido.", 403);
  }
}

// Extrae datos del navegador para asociarlos a una sesión (auditoría).
export function datosDeNavegador(request) {
  return {
    navegador: request.headers.get("user-agent") ?? null,
    ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  };
}

// Origen real de la petición. Se prefiere NEXT_PUBLIC_APP_URL cuando está
// configurado y, si no, el encabezado Origin o la URL de la petición.
// Nunca se usa una IP local fija.
export function origenDePeticion(request) {
  const configurado = process.env.NEXT_PUBLIC_APP_URL;
  if (configurado) return String(configurado).replace(/\/$/, "");

  const origen = request.headers.get("origin");
  if (origen) return String(origen).replace(/\/$/, "");

  try {
    return request.nextUrl.origin;
  } catch {
    return new URL(request.url).origin;
  }
}

// Convierte los errores de Zod en una lista legible para el cliente.
export function detallesDeZod(resultado) {
  return resultado.error.issues.map((issue) => ({
    campo: issue.path.join("."),
    mensaje: issue.message,
  }));
}
