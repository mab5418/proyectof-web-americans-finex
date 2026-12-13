// Servicio de productos: catálogo público y administración.

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import { aTexto } from "../../lib/dinero.js";
import { crearSlug } from "../../lib/codigos.js";

function serializarImagen(i) {
  return {
    id: i.id,
    secureUrl: i.secureUrl,
    ancho: i.ancho,
    alto: i.alto,
    formato: i.formato,
    textoAlternativo: i.textoAlternativo,
    orden: i.orden,
    esPrincipal: i.esPrincipal,
  };
}

function serializarInventarioDeProducto(inv) {
  return {
    id: inv.id,
    sucursalId: inv.sucursalId,
    sucursal: inv.sucursal ? { id: inv.sucursal.id, nombre: inv.sucursal.nombre, slug: inv.sucursal.slug } : undefined,
    stockActual: inv.stockActual,
    stockReservado: inv.stockReservado,
    stockDisponible: inv.stockActual - inv.stockReservado,
    stockMinimo: inv.stockMinimo,
  };
}

function serializarProductoBase(p) {
  return {
    id: p.id,
    categoriaId: p.categoriaId,
    nombre: p.nombre,
    slug: p.slug,
    sku: p.sku,
    descripcion: p.descripcion,
    unidadMedida: p.unidadMedida,
    precioMenor: Number(p.precioMenor),
    precioMayor: Number(p.precioMayor),
    cantidadMinimaMayor: p.cantidadMinimaMayor,
    activo: p.activo,
    creadaEn: p.creadaEn,
    actualizadaEn: p.actualizadaEn,
  };
}

export function serializarProducto(p) {
  const imagenes = (p.imagenes ?? []).map(serializarImagen);
  const inventarios = (p.inventarios ?? []).map(serializarInventarioDeProducto);

  return {
    ...serializarProductoBase(p),
    categoria: p.categoria ? { id: p.categoria.id, nombre: p.categoria.nombre, slug: p.categoria.slug } : undefined,
    imagenes,
    inventarios,
    imagenPrincipal: imagenes.find((i) => i.esPrincipal) ?? imagenes[0] ?? null,
  };
}

// Representación plana para el historial (JSONB). El dinero se guarda como texto.
function datosProductoParaHistorial(p) {
  return {
    categoriaId: p.categoriaId,
    nombre: p.nombre,
    slug: p.slug,
    sku: p.sku,
    descripcion: p.descripcion,
    unidadMedida: p.unidadMedida,
    precioMenor: aTexto(p.precioMenor),
    precioMayor: aTexto(p.precioMayor),
    cantidadMinimaMayor: p.cantidadMinimaMayor,
    activo: p.activo,
    eliminadoEn: p.eliminadoEn,
  };
}

async function slugUnico(base) {
  let slug = base;
  let contador = 2;
  while (await db.producto.findUnique({ where: { slug } })) {
    slug = `${base}-${contador}`;
    contador += 1;
  }
  return slug;
}

const INCLUDE_CATALOGO = {
  categoria: { select: { id: true, nombre: true, slug: true } },
  imagenes: { orderBy: [{ esPrincipal: "desc" }, { orden: "asc" }] },
  inventarios: { include: { sucursal: { select: { id: true, nombre: true, slug: true } } } },
};

// Listado público con búsqueda, categoría, sucursal y paginación.
export async function listarProductos(opciones = {}) {
  const { q, categoria, sucursal, pagina = 1, limite = 12, soloActivos = true } = opciones;
  const paginaNum = Math.max(1, Number(pagina) || 1);
  const limiteNum = Math.min(100, Math.max(1, Number(limite) || 12));

  const where = {};

  if (soloActivos) {
    where.activo = true;
    where.eliminadoEn = null;
  }

  if (categoria) where.categoria = { slug: categoria };

  if (q) {
    where.OR = [
      { nombre: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
      { descripcion: { contains: q, mode: "insensitive" } },
    ];
  }

  if (sucursal) {
    where.inventarios = { some: { sucursal: { slug: sucursal }, stockActual: { gt: 0 } } };
  }

  const [total, productos] = await Promise.all([
    db.producto.count({ where }),
    db.producto.findMany({
      where,
      include: INCLUDE_CATALOGO,
      orderBy: { nombre: "asc" },
      skip: (paginaNum - 1) * limiteNum,
      take: limiteNum,
    }),
  ]);

  return {
    data: productos.map(serializarProducto),
    meta: { pagina: paginaNum, limite: limiteNum, total },
  };
}

export async function obtenerProductoPorSlug(slug) {
  const producto = await db.producto.findFirst({
    where: { slug, activo: true, eliminadoEn: null },
    include: INCLUDE_CATALOGO,
  });

  if (!producto) throw new ErrorApi("NO_ENCONTRADO", "El producto no existe.", 404);
  return serializarProducto(producto);
}

export async function obtenerProductoPorId(id) {
  const producto = await db.producto.findUnique({
    where: { id },
    include: INCLUDE_CATALOGO,
  });

  if (!producto) throw new ErrorApi("NO_ENCONTRADO", "El producto no existe.", 404);
  return serializarProducto(producto);
}

export async function crearProducto(datos, usuarioId) {
  const slug = await slugUnico(crearSlug(datos.nombre));

  // El producto y su inventario (uno por sucursal activa) se crean en una sola
  // transacción para no dejar productos huérfanos sin inventario.
  const producto = await db.$transaction(async (tx) => {
    const creado = await tx.producto.create({
      data: {
        categoriaId: datos.categoriaId,
        nombre: datos.nombre,
        slug,
        sku: datos.sku ?? null,
        descripcion: datos.descripcion ?? null,
        unidadMedida: datos.unidadMedida ?? "UNIDAD",
        precioMenor: aTexto(datos.precioMenor),
        precioMayor: aTexto(datos.precioMayor),
        cantidadMinimaMayor: datos.cantidadMinimaMayor ?? 1,
        activo: datos.activo ?? true,
      },
    });

    const sucursales = await tx.sucursal.findMany({ where: { activo: true } });
    if (sucursales.length) {
      await tx.inventario.createMany({
        data: sucursales.map((s) => ({
          productoId: creado.id,
          sucursalId: s.id,
          stockActual: 0,
          stockReservado: 0,
          stockMinimo: 0,
        })),
      });
    }

    return creado;
  });

  await db.historialProducto.create({
    data: {
      productoId: producto.id,
      usuarioId,
      accion: "CREACION",
      despues: datosProductoParaHistorial(producto),
    },
  });

  return obtenerProductoPorId(producto.id);
}

export async function actualizarProducto(id, datos, usuarioId) {
  const actual = await db.producto.findUnique({ where: { id } });
  if (!actual || actual.eliminadoEn) throw new ErrorApi("NO_ENCONTRADO", "El producto no existe.", 404);

  const data = {};
  if (datos.nombre !== undefined) data.nombre = datos.nombre;
  if (datos.sku !== undefined) data.sku = datos.sku ?? null;
  if (datos.descripcion !== undefined) data.descripcion = datos.descripcion ?? null;
  if (datos.unidadMedida !== undefined) data.unidadMedida = datos.unidadMedida;
  if (datos.categoriaId !== undefined) data.categoriaId = datos.categoriaId;
  if (datos.precioMenor !== undefined) data.precioMenor = aTexto(datos.precioMenor);
  if (datos.precioMayor !== undefined) data.precioMayor = aTexto(datos.precioMayor);
  if (datos.cantidadMinimaMayor !== undefined) data.cantidadMinimaMayor = datos.cantidadMinimaMayor;
  if (datos.activo !== undefined) data.activo = datos.activo;

  if (datos.nombre !== undefined && datos.nombre !== actual.nombre) {
    data.slug = await slugUnico(crearSlug(datos.nombre));
  }

  const actualizado = await db.producto.update({
    where: { id },
    data,
    include: INCLUDE_CATALOGO,
  });

  let accion = "EDICION";
  if (datos.activo !== undefined && datos.activo !== actual.activo) {
    accion = datos.activo ? "ACTIVACION" : "DESACTIVACION";
  }

  await db.historialProducto.create({
    data: {
      productoId: id,
      usuarioId,
      accion,
      antes: datosProductoParaHistorial(actual),
      despues: datosProductoParaHistorial(actualizado),
    },
  });

  return serializarProducto(actualizado);
}

// Borrado lógico: desactiva y marca eliminadoEn. Nunca se borra físicamente.
export async function eliminarProducto(id, usuarioId) {
  const actual = await db.producto.findUnique({ where: { id } });
  if (!actual || actual.eliminadoEn) throw new ErrorApi("NO_ENCONTRADO", "El producto no existe.", 404);

  const actualizado = await db.producto.update({
    where: { id },
    data: { activo: false, eliminadoEn: new Date() },
  });

  await db.historialProducto.create({
    data: {
      productoId: id,
      usuarioId,
      accion: "ELIMINACION",
      antes: datosProductoParaHistorial(actual),
      despues: datosProductoParaHistorial(actualizado),
    },
  });

  return serializarProducto(actualizado);
}

// ---------------------------------------------------------------------------
// Imágenes de producto
// ---------------------------------------------------------------------------

export async function agregarImagenProducto(productoId, datos, usuarioId) {
  await obtenerProductoPorId(productoId);

  return db.$transaction(async (tx) => {
    const total = await tx.productoImagen.count({ where: { productoId } });

    // La primera imagen siempre es la principal.
    const esPrincipal = total === 0 ? true : Boolean(datos.esPrincipal);

    if (esPrincipal) {
      await tx.productoImagen.updateMany({
        where: { productoId },
        data: { esPrincipal: false },
      });
    }

    const imagen = await tx.productoImagen.create({
      data: {
        productoId,
        cloudinaryPublicId: datos.cloudinaryPublicId,
        secureUrl: datos.secureUrl,
        ancho: datos.ancho ?? null,
        alto: datos.alto ?? null,
        formato: datos.formato ?? null,
        textoAlternativo: datos.textoAlternativo ?? null,
        orden: datos.orden ?? total,
        esPrincipal,
      },
    });

    await tx.historialProducto.create({
      data: {
        productoId,
        usuarioId,
        accion: "IMAGEN_AGREGADA",
        despues: { imagenId: imagen.id, secureUrl: imagen.secureUrl, esPrincipal },
      },
    });

    return serializarImagen(imagen);
  });
}

export async function eliminarImagenProducto(imagenId, usuarioId) {
  const imagen = await db.productoImagen.findUnique({ where: { id: imagenId } });
  if (!imagen) throw new ErrorApi("NO_ENCONTRADO", "La imagen no existe.", 404);

  await db.$transaction(async (tx) => {
    await tx.productoImagen.delete({ where: { id: imagenId } });

    // Si se eliminó la principal, se promueve la siguiente imagen.
    if (imagen.esPrincipal) {
      const siguiente = await tx.productoImagen.findFirst({
        where: { productoId: imagen.productoId },
        orderBy: [{ orden: "asc" }, { creadaEn: "asc" }],
      });
      if (siguiente) {
        await tx.productoImagen.update({ where: { id: siguiente.id }, data: { esPrincipal: true } });
      }
    }

    await tx.historialProducto.create({
      data: {
        productoId: imagen.productoId,
        usuarioId,
        accion: "IMAGEN_ELIMINADA",
        antes: { imagenId, secureUrl: imagen.secureUrl },
      },
    });
  });
}

export async function establecerImagenPrincipal(imagenId, productoId, usuarioId) {
  await obtenerProductoPorId(productoId);

  const imagen = await db.productoImagen.findFirst({ where: { id: imagenId, productoId } });
  if (!imagen) throw new ErrorApi("NO_ENCONTRADO", "La imagen no existe.", 404);

  await db.$transaction(async (tx) => {
    await tx.productoImagen.updateMany({ where: { productoId }, data: { esPrincipal: false } });
    await tx.productoImagen.update({ where: { id: imagenId }, data: { esPrincipal: true } });
    await tx.historialProducto.create({
      data: {
        productoId,
        usuarioId,
        accion: "IMAGEN_PRINCIPAL",
        despues: { imagenId, secureUrl: imagen.secureUrl },
      },
    });
  });

  return obtenerProductoPorId(productoId);
}
