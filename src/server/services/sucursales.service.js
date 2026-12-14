// Servicio de sucursales.

import { cache } from "react";

import { db } from "../db/prisma.js";
import { ErrorApi } from "../api/errores.js";
import { crearSlug } from "../../lib/codigos.js";
import { EstadoReserva } from "../../lib/constantes.js";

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
  const slug = datos.slug ?? crearSlug(datos.nombre);
  const existente = await db.sucursal.findUnique({ where: { slug } });
  if (existente) {
    throw new ErrorApi(
      "DUPLICADO",
      "Ya existe una sucursal con ese nombre. Usa un nombre distinto.",
      409,
      [{ campo: "nombre", mensaje: "Ya existe una sucursal con ese nombre." }],
    );
  }

  const sucursal = await db.sucursal.create({
    data: {
      nombre: datos.nombre,
      slug,
      direccion: datos.direccion,
      ciudad: datos.ciudad,
      telefono: datos.telefono,
      whatsapp: datos.whatsapp || datos.telefono,
      mapsUrl: datos.mapsUrl || null,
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

  // Desactivar una sucursal con reservas activas requiere confirmación
  // explícita: primero se avisa y se devuelve 409.
  if (datos.activo === false) {
    const pendientes = await db.reserva.count({
      where: {
        sucursalId: id,
        estado: { in: [EstadoReserva.PENDIENTE, EstadoReserva.LISTA_ENTREGA] },
      },
    });

    if (pendientes > 0 && !datos.forzar) {
      throw new ErrorApi(
        "SUCURSAL_CON_RESERVAS",
        `Esta sucursal tiene ${pendientes} reserva(s) pendiente(s). Confirma que deseas desactivarla de todos modos.`,
        409,
        [
          {
            campo: "activo",
            mensaje: `Hay ${pendientes} reserva(s) activa(s) en esta sucursal.`,
          },
        ],
      );
    }
  }

  const data = {};
  if (datos.nombre !== undefined) data.nombre = datos.nombre;
  if (datos.direccion !== undefined) data.direccion = datos.direccion;
  if (datos.ciudad !== undefined) data.ciudad = datos.ciudad;
  if (datos.telefono !== undefined) data.telefono = datos.telefono;
  if (datos.whatsapp !== undefined && datos.whatsapp !== "") data.whatsapp = datos.whatsapp;
  if (datos.mapsUrl !== undefined) data.mapsUrl = datos.mapsUrl || null;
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
