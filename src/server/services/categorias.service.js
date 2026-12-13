// Servicio de categorías.

import { db } from "../db/prisma.js";

export async function listarCategoriasActivas() {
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
}
