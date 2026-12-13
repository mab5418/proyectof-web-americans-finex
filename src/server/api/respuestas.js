// Respuestas uniformes de la API.
//
// Formas definidas en el plan:
//   - Consulta/actualización: { "data": ... }
//   - Lista: { "data": [...], "meta": { pagina, limite, total } }
//   - Error: { "error": { codigo, mensaje, detalles? } }
//   - 204: sin cuerpo.

export function ok(data) {
  return Response.json({ data });
}

export function lista(data, meta) {
  return Response.json({ data, meta });
}

export function creado(data) {
  return Response.json({ data }, { status: 201 });
}

export function sinContenido() {
  return new Response(null, { status: 204 });
}
