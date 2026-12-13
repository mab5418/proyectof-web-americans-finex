// Prueba de punta a punta de la Fase 1 (AMERICANS FINEX).
//
// Uso:
//   node scripts/prueba-fase1.mjs
//
// Requiere:
//   - El servidor escuchando en http://localhost:3000 (o TEST_BASE_URL).
//   - Las variables de .env: DATABASE_URL, ADMIN_EMAIL y ADMIN_CONTRASENA.
//
// Los datos de prueba usan prefijos únicos (SKU "PF1-" y correos
// "prueba.fase1.") y se eliminan al terminar, incluso si la prueba falla.

import { PrismaClient } from "@prisma/client";

try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables del entorno del sistema.
}

const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const PREFIJO_SKU = "PF1-";
const PREFIJO_EMAIL = "prueba.fase1.";
const db = new PrismaClient();
const marca = Date.now().toString(36).toUpperCase();
const resultados = [];

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

function comprobar(nombre, condicion, detalle = "") {
  const ok = Boolean(condicion);
  resultados.push({ nombre, ok });
  if (ok) {
    console.log(`  ✓ ${nombre}`);
  } else {
    console.log(`  ✗ ${nombre} ${detalle}`);
    throw new Error(`Comprobación fallida: ${nombre} ${detalle}`);
  }
}

function seccion(titulo) {
  console.log(`\n== ${titulo} ==`);
}

// Jar de cookies en memoria: nunca se usa curl.exe ni el shell.
class CookieJar {
  constructor() {
    this.cookies = new Map();
  }

  guardar(respuesta) {
    const cabeceras = respuesta.headers.getSetCookie?.() ?? [];
    for (const cabecera of cabeceras) {
      const [par] = cabecera.split(";");
      const indice = par.indexOf("=");
      if (indice > 0) {
        this.cookies.set(par.slice(0, indice).trim(), par.slice(indice + 1).trim());
      }
    }
  }

  cabecera() {
    return [...this.cookies.entries()].map(([clave, valor]) => `${clave}=${valor}`).join("; ");
  }
}

// Realiza una petición a la API y devuelve { estado, json, texto }.
async function pedir(jar, ruta, { metodo = "GET", cuerpo } = {}) {
  const headers = {};
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  if (jar?.cabecera()) headers.Cookie = jar.cabecera();

  const respuesta = await fetch(BASE + ruta, {
    method: metodo,
    headers,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });

  jar?.guardar(respuesta);

  const texto = await respuesta.text();
  let json = null;
  try {
    json = texto ? JSON.parse(texto) : null;
  } catch {
    json = texto;
  }

  return { estado: respuesta.status, json, texto };
}

// Ids de todo lo creado por la prueba, para la limpieza final.
const datos = {
  categoriaId: null,
  sucursales: {},
  productoId: null,
  productoSlug: null,
  inventarioElAltoId: null,
  emailVendedor: `${PREFIJO_EMAIL}${marca.toLowerCase()}@americansfinex.com`,
};

// Elimina todos los datos de la prueba, en orden de dependencias.
async function limpiar() {
  const resumen = {};

  const productos = await db.producto.findMany({
    where: { sku: { startsWith: PREFIJO_SKU } },
    select: { id: true },
  });
  const productoIds = productos.map((p) => p.id);

  if (productoIds.length) {
    const reservas = await db.reserva.findMany({
      where: { items: { some: { productoId: { in: productoIds } } } },
      select: { id: true },
    });
    const reservaIds = reservas.map((r) => r.id);

    const ventas = await db.venta.findMany({
      where: {
        OR: [
          { items: { some: { productoId: { in: productoIds } } } },
          { reservaId: { in: reservaIds } },
        ],
      },
      select: { id: true },
    });
    const ventaIds = ventas.map((v) => v.id);

    resumen.notificaciones = (
      await db.notificacion.deleteMany({
        where: { OR: [{ productoId: { in: productoIds } }, { reservaId: { in: reservaIds } }] },
      })
    ).count;
    resumen.movimientos = (
      await db.movimientoInventario.deleteMany({ where: { productoId: { in: productoIds } } })
    ).count;
    resumen.ventas = (await db.venta.deleteMany({ where: { id: { in: ventaIds } } })).count;
    resumen.reservas = (await db.reserva.deleteMany({ where: { id: { in: reservaIds } } })).count;
    resumen.historiales = (
      await db.historialProducto.deleteMany({ where: { productoId: { in: productoIds } } })
    ).count;
    resumen.actividad = (
      await db.actividadUsuario.deleteMany({
        where: { entidadId: { in: [...productoIds, ...reservaIds, ...ventaIds] } },
      })
    ).count;
    resumen.inventarios = (
      await db.inventario.deleteMany({ where: { productoId: { in: productoIds } } })
    ).count;
    resumen.productos = (await db.producto.deleteMany({ where: { id: { in: productoIds } } })).count;
  }

  const usuarios = await db.usuario.findMany({
    where: { email: { startsWith: PREFIJO_EMAIL } },
    select: { id: true },
  });
  const usuarioIds = usuarios.map((u) => u.id);
  if (usuarioIds.length) {
    resumen.sesiones = (await db.sesion.deleteMany({ where: { usuarioId: { in: usuarioIds } } })).count;
    resumen.usuarios = (await db.usuario.deleteMany({ where: { id: { in: usuarioIds } } })).count;
  }

  return resumen;
}

// ---------------------------------------------------------------------------
// Prueba
// ---------------------------------------------------------------------------

let errorFatal = null;

try {
  seccion("0. Servidor, login y vendedor de prueba");

  const salud = await pedir(null, "/api/v1/categorias");
  comprobar("El servidor responde", salud.estado === 200);

  const admin = new CookieJar();
  const loginAdmin = await pedir(admin, "/api/v1/auth/login", {
    metodo: "POST",
    cuerpo: {
      email: process.env.ADMIN_EMAIL,
      contrasena: process.env.ADMIN_CONTRASENA,
    },
  });
  comprobar(
    "Login del administrador",
    loginAdmin.estado === 200 && loginAdmin.json?.data?.rol === "ADMIN",
    `estado=${loginAdmin.estado}`,
  );

  const categorias = await pedir(null, "/api/v1/categorias");
  const sucursales = await pedir(null, "/api/v1/sucursales");
  const elAlto = sucursales.json.data.find((s) => s.slug === "el-alto");
  const sucre = sucursales.json.data.find((s) => s.slug === "sucre");
  comprobar("Existen las 8 categorías", categorias.json.data.length === 8);
  comprobar("Existen las 2 sucursales", Boolean(elAlto) && Boolean(sucre));
  datos.categoriaId = categorias.json.data[0].id;
  datos.sucursales = { elAlto: elAlto.id, sucre: sucre.id };

  const vendedor = await pedir(admin, "/api/v1/admin/vendedores", {
    metodo: "POST",
    cuerpo: {
      nombre: `Vendedor Prueba ${marca}`,
      email: datos.emailVendedor,
      sucursalId: elAlto.id,
      contrasena: "Vendedor123!",
    },
  });
  comprobar("Creación del vendedor", vendedor.estado === 201, `estado=${vendedor.estado}`);

  const vendedorJar = new CookieJar();
  const loginVendedor = await pedir(vendedorJar, "/api/v1/auth/login", {
    metodo: "POST",
    cuerpo: { email: datos.emailVendedor, contrasena: "Vendedor123!" },
  });
  comprobar("Login del vendedor", loginVendedor.estado === 200);

  seccion("1. Producto con inventario por sucursal");

  const producto = await pedir(admin, "/api/v1/admin/productos", {
    metodo: "POST",
    cuerpo: {
      categoriaId: datos.categoriaId,
      nombre: `Producto Prueba ${marca}`,
      sku: `${PREFIJO_SKU}${marca}`,
      descripcion: "Producto temporal de la prueba de punta a punta.",
      precioMenor: "100.00",
      precioMayor: "80.00",
      cantidadMinimaMayor: 5,
    },
  });
  comprobar("Creación del producto", producto.estado === 201, `estado=${producto.estado}`);

  datos.productoId = producto.json.data.id;
  datos.productoSlug = producto.json.data.slug;

  const inventarios = producto.json.data.inventarios;
  const invElAlto = inventarios.find((i) => i.sucursalId === elAlto.id);
  const invSucre = inventarios.find((i) => i.sucursalId === sucre.id);
  comprobar(
    "El producto se creó con inventario en ambas sucursales",
    inventarios.length === 2 && Boolean(invElAlto) && Boolean(invSucre),
    `inventarios=${inventarios.length}`,
  );
  datos.inventarioElAltoId = invElAlto.id;

  const ajusteElAlto = await pedir(admin, `/api/v1/admin/inventario/${invElAlto.id}`, {
    metodo: "PATCH",
    cuerpo: { stockActual: 10, stockMinimo: 2 },
  });
  comprobar(
    "Ajuste de stock en El Alto (10 unidades)",
    ajusteElAlto.estado === 200 && ajusteElAlto.json.data.stockActual === 10,
  );

  const ajusteSucre = await pedir(admin, `/api/v1/admin/inventario/${invSucre.id}`, {
    metodo: "PATCH",
    cuerpo: { stockActual: 5, stockMinimo: 1 },
  });
  comprobar("Ajuste de stock en Sucre (5 unidades)", ajusteSucre.estado === 200);

  async function reservar(cantidad, extra = {}) {
    return pedir(null, "/api/v1/reservas", {
      metodo: "POST",
      cuerpo: {
        sucursalId: elAlto.id,
        clienteNombre: "Cliente Prueba",
        clienteTelefono: "70000000",
        items: [{ productoId: datos.productoId, cantidad }],
        ...extra,
      },
    });
  }

  async function inventarioElAlto() {
    const respuesta = await pedir(admin, `/api/v1/admin/inventario/${datos.inventarioElAltoId}`);
    return respuesta.json.data;
  }

  async function cancelar(reservaId) {
    return pedir(vendedorJar, `/api/v1/vendedor/reservas/${reservaId}/estado`, {
      metodo: "PATCH",
      cuerpo: { estado: "CANCELADA", motivoCancelacion: "Prueba de punta a punta" },
    });
  }

  seccion("2. Regla de precio mayorista por línea");

  // Se envía un "total" adulterado: el servidor debe ignorarlo y recalcular.
  const reservaMayor = await reservar(5, { total: 1 });
  const lineaMayor = reservaMayor.json.data.items[0];
  comprobar("Reserva de 5 unidades creada", reservaMayor.estado === 201);
  comprobar(
    "Con 5 unidades (>= mínimo) se aplica el precio MAYOR (80 x 5 = 400)",
    lineaMayor.tipoPrecio === "MAYOR" &&
      lineaMayor.precioUnitario === 80 &&
      lineaMayor.subtotal === 400,
    JSON.stringify(lineaMayor),
  );
  comprobar(
    "El servidor ignora el total enviado por el navegador",
    reservaMayor.json.data.total === 400,
    `total=${reservaMayor.json.data.total}`,
  );

  const reservaMenor = await reservar(2);
  const lineaMenor = reservaMenor.json.data.items[0];
  comprobar(
    "Con 2 unidades (< mínimo) se aplica el precio MENOR (100 x 2 = 200)",
    lineaMenor.tipoPrecio === "MENOR" &&
      lineaMenor.precioUnitario === 100 &&
      lineaMenor.subtotal === 200,
    JSON.stringify(lineaMenor),
  );

  const canceladaMayor = await cancelar(reservaMayor.json.data.id);
  const canceladaMenor = await cancelar(reservaMenor.json.data.id);
  comprobar("Cancelación de ambas reservas", canceladaMayor.estado === 200 && canceladaMenor.estado === 200);

  seccion("3. Concurrencia: nunca stock negativo");

  await pedir(admin, `/api/v1/admin/inventario/${datos.inventarioElAltoId}`, {
    metodo: "PATCH",
    cuerpo: { stockActual: 3, stockMinimo: 2 },
  });

  const intentos = await Promise.all(Array.from({ length: 5 }, () => reservar(1)));
  const exitos = intentos.filter((r) => r.estado === 201);
  const conflictos = intentos.filter((r) => r.estado === 409);
  const inesperados = intentos.filter((r) => r.estado !== 201 && r.estado !== 409);

  comprobar(
    "De 5 reservas simultáneas con stock 3: nunca más de 3 tienen éxito",
    exitos.length >= 1 && exitos.length <= 3,
    `201=${exitos.length} 409=${conflictos.length} otros=${inesperados.map((r) => r.estado).join(",")}`,
  );
  comprobar(
    "Las restantes reciben 409 (conflicto de stock), sin errores 500",
    exitos.length + conflictos.length === 5 && inesperados.length === 0,
  );

  const trasConcurrencia = await inventarioElAlto();
  comprobar(
    "El stock no quedó negativo ni sobrevendido: actual=3, reservado=éxitos, disponible=3-éxitos",
    trasConcurrencia.stockActual === 3 &&
      trasConcurrencia.stockReservado === exitos.length &&
      trasConcurrencia.stockDisponible === 3 - exitos.length,
    JSON.stringify(trasConcurrencia),
  );

  for (const intento of exitos) await cancelar(intento.json.data.id);
  const trasLiberar = await inventarioElAlto();
  comprobar("Tras cancelar las 3 reservas, reservado vuelve a 0", trasLiberar.stockReservado === 0);

  // Alertas de stock: se crean y se resuelven al recuperar el stock.
  await pedir(admin, `/api/v1/admin/inventario/${datos.inventarioElAltoId}`, {
    metodo: "PATCH",
    cuerpo: { stockActual: 3, stockMinimo: 5 },
  });
  const alertasActivas = await pedir(admin, "/api/v1/admin/notificaciones?soloActivas=true&limite=100");
  comprobar(
    "Se genera una alerta STOCK_BAJO al quedar stock por debajo del mínimo",
    alertasActivas.json.data.some((n) => n.productoId === datos.productoId && n.tipo === "STOCK_BAJO"),
  );

  await pedir(admin, `/api/v1/admin/inventario/${datos.inventarioElAltoId}`, {
    metodo: "PATCH",
    cuerpo: { stockActual: 10 },
  });
  const alertasTrasRecuperar = await pedir(admin, "/api/v1/admin/notificaciones?soloActivas=true&limite=100");
  comprobar(
    "La alerta se marca como resuelta al recuperar el stock",
    !alertasTrasRecuperar.json.data.some((n) => n.productoId === datos.productoId && n.tipo === "STOCK_BAJO"),
  );

  seccion("4. Cancelación exacta y confirmación con una sola venta");

  const antesCancelar = await inventarioElAlto();
  const reservaCancelar = await reservar(4);
  const conReserva = await inventarioElAlto();
  comprobar(
    "Reservar 4 aumenta el reservado exactamente en 4",
    conReserva.stockReservado === antesCancelar.stockReservado + 4,
  );

  await cancelar(reservaCancelar.json.data.id);
  const trasCancelar = await inventarioElAlto();
  comprobar(
    "Cancelar libera exactamente lo reservado y no toca el stock actual",
    trasCancelar.stockReservado === antesCancelar.stockReservado &&
      trasCancelar.stockActual === antesCancelar.stockActual,
    JSON.stringify(trasCancelar),
  );

  const reservaConfirmar = await reservar(4);
  const stockAntesConfirmar = await inventarioElAlto();
  const confirmacion = await pedir(vendedorJar, "/api/v1/vendedor/ventas", {
    metodo: "POST",
    cuerpo: { reservaId: reservaConfirmar.json.data.id, metodoPago: "EFECTIVO" },
  });
  comprobar(
    "Confirmar la reserva crea la venta (201, origen RESERVA)",
    confirmacion.estado === 201 && confirmacion.json.data.origen === "RESERVA",
    `estado=${confirmacion.estado}`,
  );

  const stockTrasConfirmar = await inventarioElAlto();
  comprobar(
    "Confirmar descuenta stock actual y reservado en 4",
    stockTrasConfirmar.stockActual === stockAntesConfirmar.stockActual - 4 &&
      stockTrasConfirmar.stockReservado === stockAntesConfirmar.stockReservado - 4,
    JSON.stringify(stockTrasConfirmar),
  );

  const segundaConfirmacion = await pedir(vendedorJar, "/api/v1/vendedor/ventas", {
    metodo: "POST",
    cuerpo: { reservaId: reservaConfirmar.json.data.id, metodoPago: "EFECTIVO" },
  });
  comprobar(
    "Una segunda confirmación de la misma reserva devuelve 409",
    segundaConfirmacion.estado === 409,
    `estado=${segundaConfirmacion.estado}`,
  );

  const ventasDeReserva = await db.venta.count({ where: { reservaId: reservaConfirmar.json.data.id } });
  comprobar("En la base existe una sola venta para esa reserva", ventasDeReserva === 1);

  seccion("5. Permisos por sucursal, DELETE lógico e historiales");

  const reservaSucre = await pedir(null, "/api/v1/reservas", {
    metodo: "POST",
    cuerpo: {
      sucursalId: sucre.id,
      clienteNombre: "Cliente Sucre",
      clienteTelefono: "71111111",
      items: [{ productoId: datos.productoId, cantidad: 1 }],
    },
  });
  comprobar("Reserva creada en la sucursal Sucre", reservaSucre.estado === 201);

  const transicionAjena = await pedir(
    vendedorJar,
    `/api/v1/vendedor/reservas/${reservaSucre.json.data.id}/estado`,
    { metodo: "PATCH", cuerpo: { estado: "LISTA_ENTREGA" } },
  );
  comprobar(
    "El vendedor de El Alto no puede operar una reserva de Sucre (403)",
    transicionAjena.estado === 403,
    `estado=${transicionAjena.estado}`,
  );

  const listadoVendedor = await pedir(
    vendedorJar,
    `/api/v1/vendedor/reservas?q=${reservaSucre.json.data.codigo}`,
  );
  comprobar(
    "El listado del vendedor no muestra reservas de otra sucursal",
    listadoVendedor.json.data.length === 0,
  );

  const edicion = await pedir(admin, `/api/v1/admin/productos/${datos.productoId}`, {
    metodo: "PATCH",
    cuerpo: { descripcion: "Descripción editada por la prueba." },
  });
  comprobar("Edición del producto", edicion.estado === 200);

  const eliminacion = await pedir(admin, `/api/v1/admin/productos/${datos.productoId}`, {
    metodo: "DELETE",
  });
  comprobar(
    "DELETE lógico devuelve 204 sin cuerpo",
    eliminacion.estado === 204 && eliminacion.texto === "",
    `estado=${eliminacion.estado}`,
  );

  const detallePublico = await pedir(null, `/api/v1/productos/${datos.productoSlug}`);
  comprobar("El producto eliminado ya no aparece en el catálogo (404)", detallePublico.estado === 404);

  const registroDb = await db.producto.findUnique({ where: { id: datos.productoId } });
  comprobar(
    "El producto conserva su registro con eliminadoEn (borrado lógico)",
    Boolean(registroDb?.eliminadoEn) && registroDb?.activo === false,
  );

  const historialProducto = await pedir(
    admin,
    `/api/v1/admin/historial/productos?productoId=${datos.productoId}&limite=100`,
  );
  const acciones = new Set(historialProducto.json.data.map((h) => h.accion));
  comprobar(
    "Cada cambio del producto genera historial (CREACION, EDICION, ELIMINACION)",
    acciones.has("CREACION") && acciones.has("EDICION") && acciones.has("ELIMINACION"),
    [...acciones].join(","),
  );

  const historialInventario = await pedir(
    admin,
    `/api/v1/admin/historial/inventario?productoId=${datos.productoId}&limite=100`,
  );
  const tiposMovimiento = new Set(historialInventario.json.data.map((m) => m.tipo));
  comprobar(
    "Cada movimiento de inventario queda auditado (ENTRADA/AJUSTE, RESERVA, LIBERACION_RESERVA, VENTA)",
    ["RESERVA", "LIBERACION_RESERVA", "VENTA"].every((t) => tiposMovimiento.has(t)) &&
      (tiposMovimiento.has("ENTRADA") || tiposMovimiento.has("AJUSTE")),
    [...tiposMovimiento].join(","),
  );
} catch (error) {
  errorFatal = error;
  console.error(`\n✗ ${error.message}`);
} finally {
  const resumenLimpieza = await limpiar();
  console.log(`\nLimpieza de datos de prueba: ${JSON.stringify(resumenLimpieza)}`);
  await db.$disconnect();
}

const fallidas = resultados.filter((r) => !r.ok).length;
console.log(
  `\nResumen: ${resultados.length - fallidas}/${resultados.length} comprobaciones correctas.`,
);

process.exitCode = errorFatal || fallidas > 0 ? 1 : 0;
