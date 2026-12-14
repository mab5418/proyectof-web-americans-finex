// Manejo uniforme de errores de la API.
//
// Todas las rutas devuelven errores con la misma forma:
//   { "error": { "codigo", "mensaje", "detalles"? } }

// Error de negocio/validación con un código y un estado HTTP conocidos.
export class ErrorApi extends Error {
  constructor(codigo, mensaje, estado = 400, detalles = undefined) {
    super(mensaje);
    this.name = "ErrorApi";
    this.codigo = codigo;
    this.estado = estado;
    this.detalles = detalles;
  }
}

// Convierte cualquier error (conocido o inesperado) en una Response JSON.
export function respuestaDeError(error) {
  if (error instanceof ErrorApi) {
    return Response.json(
      {
        error: {
          codigo: error.codigo,
          mensaje: error.mensaje,
          ...(error.detalles ? { detalles: error.detalles } : {}),
        },
      },
      { status: error.estado },
    );
  }

  // Errores conocidos de Prisma.
  if (error?.code === "P2002") {
    const objetivo = error.meta?.target;
    const campos = Array.isArray(objetivo)
      ? objetivo
      : typeof objetivo === "string"
        ? [objetivo]
        : [];
    const detalles = campos.map((campo) => ({
      campo,
      mensaje: "Este valor ya está registrado. Usa uno distinto.",
    }));

    return Response.json(
      {
        error: {
          codigo: "DUPLICADO",
          mensaje: "Ya existe un registro con ese valor.",
          ...(detalles.length ? { detalles } : {}),
        },
      },
      { status: 409 },
    );
  }
  if (error?.code === "P2003") {
    return Response.json(
      { error: { codigo: "REFERENCIA_INVALIDA", mensaje: "La referencia indicada no existe." } },
      { status: 409 },
    );
  }
  if (error?.code === "P2025") {
    return Response.json(
      { error: { codigo: "NO_ENCONTRADO", mensaje: "El recurso no existe." } },
      { status: 404 },
    );
  }

  // Nunca filtrar secretos ni trazas al cliente.
  console.error("[API] Error no controlado:", error);
  return Response.json(
    { error: { codigo: "INTERNO", mensaje: "Error interno del servidor." } },
    { status: 500 },
  );
}

// Errores internos de Next.js que indican que una ruta GET debe renderizarse
// dinámicamente (Cache Components). No deben convertirse en respuestas 500:
// hay que relanzarlos para que Next.js marque la ruta como dinámica.
function esErrorDePrerender(error) {
  if (!error || typeof error !== "object") return false;
  if (error.digest === "DYNAMIC_SERVER_USAGE") return true;
  if (error.digest === "NEXT_PRERENDER_INTERRUPTED") return true;
  if (error.code === "NEXT_STATIC_GEN_BAILOUT") return true;
  if (typeof error.digest === "string" && error.digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")) {
    return true;
  }
  return false;
}

// Envuelve un controlador para capturar errores y devolver la respuesta adecuada.
export function controlador(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      if (esErrorDePrerender(error)) throw error;
      return respuestaDeError(error);
    }
  };
}
