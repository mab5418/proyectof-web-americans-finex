// Validaciones compartidas entre el navegador y el servidor.
//
// Los patrones usan propiedades Unicode para aceptar acentos y la ñ:
// - Nombre: letras y espacios únicamente.
// - Teléfono: dígitos únicamente (7 a 15, suficiente para Bolivia y prefijos).

export const PATRON_NOMBRE = /^[\p{L}]+(?: [\p{L}]+)*$/u;
export const PATRON_TELEFONO = /^\d{7,15}$/;
export const PATRON_SOLO_DIGITOS = /^\d*$/;

export const MENSAJE_NOMBRE =
  "El nombre solo puede contener letras y espacios (sin números ni símbolos).";
export const MENSAJE_TELEFONO =
  "El teléfono solo puede contener números, entre 7 y 15 dígitos.";
export const MENSAJE_NOMBRE_REQUERIDO = "Escribe el nombre completo.";

// Devuelve un mensaje de error o null si el nombre es válido.
export function errorNombre(valor, { requerido = true } = {}) {
  const texto = String(valor ?? "").trim();
  if (!texto) return requerido ? MENSAJE_NOMBRE_REQUERIDO : null;
  if (texto.length < 2) return "El nombre debe tener al menos 2 letras.";
  if (texto.length > 120) return "El nombre no puede superar los 120 caracteres.";
  if (!PATRON_NOMBRE.test(texto)) return MENSAJE_NOMBRE;
  return null;
}

// Devuelve un mensaje de error o null si el teléfono es válido.
export function errorTelefono(valor, { requerido = true } = {}) {
  const texto = String(valor ?? "").trim();
  if (!texto) return requerido ? "Escribe el número de teléfono." : null;
  if (!/^\d+$/.test(texto)) return "El teléfono solo puede contener números.";
  if (!PATRON_TELEFONO.test(texto)) {
    return "El teléfono debe tener entre 7 y 15 dígitos.";
  }
  return null;
}

// Requisitos de contraseña que la interfaz muestra en tiempo real.
export const REQUISITOS_CONTRASENA = Object.freeze([
  { clave: "longitud", etiqueta: "Mínimo 8 caracteres", probar: (v) => v.length >= 8 },
  { clave: "mayuscula", etiqueta: "Al menos una mayúscula", probar: (v) => /[A-Z]/.test(v) },
  { clave: "minuscula", etiqueta: "Al menos una minúscula", probar: (v) => /[a-z]/.test(v) },
  {
    clave: "numero-o-especial",
    etiqueta: "Al menos un número o carácter especial",
    probar: (v) => /[0-9]|[^A-Za-z0-9]/.test(v),
  },
]);

export function estadoRequisitosContrasena(valor = "") {
  return REQUISITOS_CONTRASENA.map((requisito) => ({
    clave: requisito.clave,
    etiqueta: requisito.etiqueta,
    cumple: requisito.probar(String(valor)),
  }));
}

// Devuelve un mensaje de error o null si la contraseña es segura.
export function errorContrasena(valor) {
  const texto = String(valor ?? "");
  if (!texto) return "Escribe una contraseña.";
  if (texto.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  if (texto.length > 200) return "La contraseña no puede superar los 200 caracteres.";
  if (!/[A-Z]/.test(texto)) return "La contraseña debe incluir al menos una mayúscula.";
  if (!/[a-z]/.test(texto)) return "La contraseña debe incluir al menos una minúscula.";
  if (!/[0-9]|[^A-Za-z0-9]/.test(texto)) {
    return "La contraseña debe incluir al menos un número o un carácter especial.";
  }
  return null;
}

// Sitios de imágenes de producto: acepta https y rutas relativas del sitio.
export function errorImagenUrl(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return null;
  if (texto.startsWith("/")) return null;
  try {
    const url = new URL(texto);
    if (url.protocol === "https:" || url.protocol === "http:") return null;
  } catch {
    // URL inválida.
  }
  return "Escribe una URL válida (https://...) o una ruta de imagen del sitio.";
}
