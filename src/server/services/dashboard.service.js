// Servicio del dashboard administrativo (KPIs y series para gráficos).

import { db } from "../db/prisma.js";
import { EstadoReserva } from "../../lib/constantes.js";

export async function obtenerDashboard() {
  const hace7dias = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [totalVentas, ingresos, reservasPendientes, productosActivos, inventarios, ventas7dias, topProductos] =
    await Promise.all([
      db.venta.count(),
      db.venta.aggregate({ _sum: { total: true } }),
      db.reserva.count({
        where: { estado: { in: [EstadoReserva.PENDIENTE, EstadoReserva.LISTA_ENTREGA] } },
      }),
      db.producto.count({ where: { activo: true, eliminadoEn: null } }),
      db.inventario.findMany({
        select: { stockActual: true, stockMinimo: true, stockReservado: true },
      }),
      db.venta.findMany({
        where: { creadaEn: { gte: hace7dias } },
        select: { total: true, creadaEn: true },
        orderBy: { creadaEn: "asc" },
      }),
      db.ventaItem.groupBy({
        by: ["productoNombre"],
        _sum: { cantidad: true },
        orderBy: { _sum: { cantidad: "desc" } },
        take: 5,
      }),
    ]);

  const stockBajo = inventarios.filter(
    (i) => i.stockActual <= 0 || (i.stockMinimo > 0 && i.stockActual <= i.stockMinimo),
  ).length;

  // Serie de ventas por día (últimos 7 días) agregada en JavaScript.
  const ventasPorDia = [];
  for (let d = 6; d >= 0; d -= 1) {
    const dia = new Date(Date.now() - d * 24 * 60 * 60 * 1000);
    const clave = dia.toISOString().slice(0, 10);
    const delDia = ventas7dias.filter((v) => v.creadaEn.toISOString().slice(0, 10) === clave);
    ventasPorDia.push({
      fecha: clave,
      cantidad: delDia.length,
      total: delDia.reduce((acc, v) => acc + Number(v.total), 0),
    });
  }

  return {
    kpis: {
      totalVentas,
      ingresosTotales: Number(ingresos._sum.total ?? 0),
      reservasPendientes,
      productosActivos,
      stockBajo,
    },
    series: {
      ventasPorDia,
      topProductos: topProductos.map((p) => ({
        productoNombre: p.productoNombre,
        cantidad: p._sum.cantidad,
      })),
    },
  };
}
