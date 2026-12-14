// Filtro de lenguaje ofensivo para notas y textos libres.
//
// Funciona igual en cliente y servidor (sin dependencias de Node). Normaliza
// mayúsculas, tildes, sustituciones típicas (0 -> o, @ -> a, $ -> s) y separa
// palabras pegadas por puntos o guiones para detectar las variantes habituales.

const PALABRAS = [
  "pendejo",
  "pendeja",
  "cabron",
  "cabrona",
  "mierda",
  "puta",
  "puto",
  "putita",
  "hijoputa",
  "hijueputa",
  "verga",
  "culo",
  "imbecil",
  "estupido",
  "estupida",
  "idiota",
  "maricon",
  "zorra",
  "perra",
  "joder",
  "jodete",
  "cojudo",
  "cojuda",
  "huevon",
  "huevona",
  "boludo",
  "boluda",
  "pelotudo",
  "tarado",
  "tarada",
  "retrasado",
  "retrasada",
  "chinga",
  "chingada",
  "malparido",
  "gonorrea",
  "ojete",
  "culero",
  "mamaguevo",
  "chupapija",
  "pijudo",
  "careculo",
  "conchatumadre",
  "hdp",
  "ptm",
  "ctm",
  "malnacido",
  "malnacida",
  "gilipollas",
  "subnormal",
  "culiao",
  "culiada",
  "conchudo",
  "conchuda",
  "mamon",
  "mamona",
];

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/@/g, "a")
    .replace(/\$/g, "s")
    .replace(/[^a-zñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Devuelve la palabra detectada o null si el texto es aceptable.
export function detectarLenguajeOfensivo(texto) {
  const limpio = normalizar(texto);
  if (!limpio) return null;

  const palabrasTexto = new Set(limpio.split(" "));
  const compacto = limpio.replace(/\s/g, "");

  for (const palabra of PALABRAS) {
    if (palabrasTexto.has(palabra)) return palabra;

    // Variantes pegadas: "hijodeputa", "conchatumadre".
    if (palabra.length >= 5 && compacto.includes(palabra)) return palabra;
  }

  // Letras repetidas dentro de una misma palabra: "puuuta", "idiotaaa".
  for (const token of palabrasTexto) {
    for (const palabra of PALABRAS) {
      if (palabra.length < 4) continue;
      const patron = new RegExp(
        `^${palabra.split("").map((letra) => `${letra}+`).join("")}$`,
      );
      if (patron.test(token)) return palabra;
    }
  }

  return null;
}

export const MENSAJE_NOTAS_OFENSIVAS =
  "Las notas contienen lenguaje ofensivo. Escribe el detalle con respeto.";

export const MENSAJE_COMENTARIO_OFENSIVO =
  "El comentario contiene lenguaje ofensivo o insultos. Escribe tu opinión con respeto.";
