// Cliente HTTP para las APIs internas del sistema (/api/v1).
//
// Pensado para componentes cliente: usa rutas relativas del mismo origen y
// la cookie de sesión (HttpOnly) viaja automáticamente con `same-origin`.
// Las páginas de servidor deben llamar directamente a los servicios de
// src/server/services/ en lugar de hacer peticiones HTTP contra su propio
// despliegue (PLAN.md §1, "Flujo de datos").

export const RUTA_API = "/api/v1";

// Error normalizado de la API. Conserva el código de negocio, el estado HTTP
// y los detalles de validación que devuelve el servidor:
// { error: { codigo, mensaje, detalles? } }
export class ErrorApi extends Error {
  constructor(mensaje, { codigo = "ERROR_API", estado = 0, detalles = null } = {}) {
    super(mensaje);
    this.name = "ErrorApi";
    this.codigo = codigo;
    this.estado = estado;
    this.detalles = detalles;
  }
}

export function esErrorApi(error) {
  return error instanceof ErrorApi;
}

// Convierte { pagina, limite, categoria } en "?pagina=1&categoria=mallas".
// Omite valores undefined, null o cadena vacía.
function construirConsulta(consulta) {
  if (!consulta) return "";

  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(consulta)) {
    if (valor === undefined || valor === null || valor === "") continue;
    if (Array.isArray(valor)) {
      for (const item of valor) parametros.append(clave, String(item));
    } else {
      parametros.set(clave, String(valor));
    }
  }

  const texto = parametros.toString();
  return texto ? `?${texto}` : "";
}

async function leerCuerpo(respuesta) {
  if (respuesta.status === 204) return null;

  const texto = await respuesta.text();
  if (!texto) return null;

  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

// Petición genérica. Devuelve el cuerpo completo ({ data, meta }) o null.
export async function solicitar(ruta, { metodo = "GET", cuerpo, consulta, signal, headers } = {}) {
  const url = `${RUTA_API}${ruta}${construirConsulta(consulta)}`;

  const respuesta = await fetch(url, {
    method: metodo,
    credentials: "same-origin",
    signal,
    headers: {
      Accept: "application/json",
      ...(cuerpo !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
  });

  const datos = await leerCuerpo(respuesta);

  if (!respuesta.ok) {
    const error = datos?.error ?? {};
    throw new ErrorApi(error.mensaje ?? "No se pudo completar la solicitud.", {
      codigo: error.codigo ?? "ERROR_API",
      estado: respuesta.status,
      detalles: error.detalles ?? null,
    });
  }

  return datos;
}

// Atajos por método HTTP.
export const api = {
  obtener: (ruta, opciones) => solicitar(ruta, opciones),
  crear: (ruta, cuerpo, opciones) => solicitar(ruta, { ...opciones, metodo: "POST", cuerpo }),
  actualizar: (ruta, cuerpo, opciones) => solicitar(ruta, { ...opciones, metodo: "PATCH", cuerpo }),
  eliminar: (ruta, opciones) => solicitar(ruta, { ...opciones, metodo: "DELETE" }),
};
