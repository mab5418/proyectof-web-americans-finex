// Servicio de sucursales.

import { cache } from "react";

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";

export function serializarSucursal(s) {
  return {
    id: s.id,
    nombre: s.nombre,
    slug: s.slug,
    direccion: s.direccion,
    ciudad: s.ciudad,
    telefono: s.telefono,
    whatsapp: s.whatsapp,
    mapsUrl: s.mapsUrl,
    latitud: s.latitud ? Number(s.latitud) : null,
    longitud: s.longitud ? Number(s.longitud) : null,
    zonaHoraria: s.zonaHoraria,
    activo: s.activo,
    horarios: (s.horarios ?? []).map((h) => ({
      diaSemana: h.diaSemana,
      horaApertura: h.horaApertura,
      horaCierre: h.horaCierre,
      cerrado: h.cerrado,
    })),
  };
}

// Memoizado por petición: layout, footer y landing comparten el resultado.
export const listarSucursalesActivas = cache(async () => {
  const sucursales = await db.sucursal.findMany({
    where: { activo: true },
    include: { horarios: { orderBy: { diaSemana: "asc" } } },
    orderBy: { nombre: "asc" },
  });

  return sucursales.map(serializarSucursal);
});

export async function listarSucursales() {
  const sucursales = await db.sucursal.findMany({
    include: { horarios: { orderBy: { diaSemana: "asc" } } },
    orderBy: { nombre: "asc" },
  });

  return sucursales.map(serializarSucursal);
}

export async function obtenerSucursalPorId(id) {
  const sucursal = await db.sucursal.findUnique({
    where: { id },
    include: { horarios: { orderBy: { diaSemana: "asc" } } },
  });

  if (!sucursal) throw new ErrorApi("NO_ENCONTRADO", "La sucursal no existe.", 404);
  return sucursal;
}

export async function obtenerSucursalActivaPorId(id) {
  const sucursal = await db.sucursal.findFirst({ where: { id, activo: true } });
  if (!sucursal) throw new ErrorApi("NO_ENCONTRADO", "La sucursal no existe o está inactiva.", 404);
  return sucursal;
}

export async function crearSucursal(datos) {
  const sucursal = await db.sucursal.create({
    data: {
      nombre: datos.nombre,
      slug: datos.slug ?? datos.nombre.toLowerCase().trim().replace(/\s+/g, "-"),
      direccion: datos.direccion,
      ciudad: datos.ciudad,
      telefono: datos.telefono,
      whatsapp: datos.whatsapp ?? datos.telefono,
      mapsUrl: datos.mapsUrl ?? null,
      latitud: datos.latitud ?? null,
      longitud: datos.longitud ?? null,
    },
    include: { horarios: true },
  });

  if (datos.horarios?.length) {
    for (const horario of datos.horarios) {
      await db.horarioSucursal.create({
        data: { ...horario, sucursalId: sucursal.id },
      });
    }
  }

  // Crea inventario vacío para todos los productos activos en la nueva sucursal.
  const productos = await db.producto.findMany({ where: { eliminadoEn: null }, select: { id: true } });
  if (productos.length) {
    await db.inventario.createMany({
      data: productos.map((p) => ({
        productoId: p.id,
        sucursalId: sucursal.id,
        stockActual: 0,
        stockReservado: 0,
        stockMinimo: 0,
      })),
    });
  }

  return obtenerSucursalPorId(sucursal.id);
}

export async function actualizarSucursal(id, datos) {
  await obtenerSucursalPorId(id);

  const data = {};
  if (datos.nombre !== undefined) data.nombre = datos.nombre;
  if (datos.direccion !== undefined) data.direccion = datos.direccion;
  if (datos.ciudad !== undefined) data.ciudad = datos.ciudad;
  if (datos.telefono !== undefined) data.telefono = datos.telefono;
  if (datos.whatsapp !== undefined) data.whatsapp = datos.whatsapp;
  if (datos.mapsUrl !== undefined) data.mapsUrl = datos.mapsUrl;
  if (datos.latitud !== undefined) data.latitud = datos.latitud;
  if (datos.longitud !== undefined) data.longitud = datos.longitud;
  if (datos.activo !== undefined) data.activo = datos.activo;

  await db.sucursal.update({ where: { id }, data });

  if (datos.horarios) {
    await db.horarioSucursal.deleteMany({ where: { sucursalId: id } });
    for (const horario of datos.horarios) {
      await db.horarioSucursal.create({ data: { ...horario, sucursalId: id } });
    }
  }

  return obtenerSucursalPorId(id);
}
