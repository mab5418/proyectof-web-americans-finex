// Servicio de categorías.

import { cache } from "react";

import { db } from "../db/prisma.js";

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
