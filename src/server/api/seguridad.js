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

// Normaliza un origen a "protocolo://host[:puerto]" en minúsculas.
// Devuelve null cuando el valor no es una URL válida.
function normalizarOrigen(valor) {
  if (!valor) return null;

  try {
    return new URL(String(valor).trim()).origin.toLowerCase();
  } catch {
    return null;
  }
}

// URL de la petición: se prefiere request.nextUrl y se usa request.url como
// respaldo. Devuelve null si ninguna es válida.
function urlDePeticion(request) {
  try {
    if (request.nextUrl?.origin) return new URL(request.nextUrl.origin);
  } catch {
    // request.nextUrl no está disponible: se intenta con request.url.
  }

  try {
    return new URL(request.url);
  } catch {
    return null;
  }
}

// Orígenes considerados propios de esta aplicación:
// - NEXT_PUBLIC_APP_URL (cuando está configurado).
// - El origen real de la petición (puerto/host resuelto por el servidor).
// - Las cabeceras de proxy (x-forwarded-host / host) con su protocolo.
// Esto permite cerrar sesión en cualquier puerto de desarrollo o dominio propio
// sin abrir la puerta a orígenes externos, que siguen rechazándose.
function origenesPermitidos(request) {
  const permitidos = new Set();

  const configurado = normalizarOrigen(process.env.NEXT_PUBLIC_APP_URL);
  if (configurado) permitidos.add(configurado);

  const url = urlDePeticion(request);
  if (url) permitidos.add(url.origin.toLowerCase());

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) {
    const protocoloDeclarado = request.headers.get("x-forwarded-proto");
    const protocolo =
      (protocoloDeclarado ?? url?.protocol.replace(":", "") ?? "http").toLowerCase() ===
      "https"
        ? "https"
        : "http";
    permitidos.add(normalizarOrigen(`${protocolo}://${host}`));
  }

  permitidos.delete(null);
  return permitidos;
}

// Comprueba el origen de la petición para reducir riesgos CSRF.
// Solo se aplica cuando el cliente envía el encabezado Origin; las peticiones
// sin Origin (cURL, pruebas, llamadas servidor a servidor) no se rechazan.
export function verificarOrigen(request) {
  const origen = request.headers.get("origin");
  if (!origen) return;

  const origenNormalizado = normalizarOrigen(origen);

  if (!origenNormalizado || !origenesPermitidos(request).has(origenNormalizado)) {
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
