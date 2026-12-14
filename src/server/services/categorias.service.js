// Servicio de categorías.

import { cache } from "react";

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import { crearSlug } from "../../lib/codigos.js";

// Memoizado por petición: layout, navegación, footer y landing comparten el
// mismo resultado sin repetir la consulta.
export const listarCategoriasActivas = cache(async () => {
  const categorias = await db.categoria.findMany({
    where: { activo: true },
    orderBy: [{ orden: "asc" }, { nombre: "asc" }],
  });

  return categorias.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    slug: c.slug,
    descripcion: c.descripcion,
    imagenUrl: c.imagenUrl,
    imagenAlt: c.imagenAlt,
    orden: c.orden,
  }));
});

// Crea una categoría desde el panel de productos. El slug se genera del nombre
// y debe ser único para que el catálogo pueda filtrar por él.
export async function crearCategoria(datos, usuarioId) {
  const nombre = datos.nombre.trim();
  const slug = crearSlug(nombre);

  if (!slug) {
    throw new ErrorApi("VALIDACION", "El nombre de la categoría no es válido.", 400, [
      { campo: "nombre", mensaje: "Usa letras o números en el nombre." },
    ]);
  }

  const existente = await db.categoria.findFirst({
    where: { OR: [{ nombre }, { slug }] },
  });

  if (existente) {
    throw new ErrorApi("DUPLICADO", "Ya existe una categoría con ese nombre.", 409, [
      { campo: "nombre", mensaje: "Ya existe una categoría con ese nombre." },
    ]);
  }

  const orden =
    datos.orden ??
    ((await db.categoria.aggregate({ _max: { orden: true } }))._max.orden ?? 0) + 1;

  const categoria = await db.categoria.create({
    data: {
      nombre,
      slug,
      descripcion: datos.descripcion ?? null,
      orden,
    },
  });

  await db.actividadUsuario.create({
    data: {
      usuarioId,
      accion: "CATEGORIA_CREADA",
      entidadTipo: "Categoria",
      entidadId: categoria.id,
      detalle: { nombre: categoria.nombre, slug: categoria.slug },
    },
  });

  return {
    id: categoria.id,
    nombre: categoria.nombre,
    slug: categoria.slug,
    descripcion: categoria.descripcion,
    imagenUrl: categoria.imagenUrl,
    imagenAlt: categoria.imagenAlt,
    orden: categoria.orden,
  };
}
