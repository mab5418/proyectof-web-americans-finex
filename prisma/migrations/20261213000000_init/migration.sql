-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('ADMIN', 'VENDEDOR');

-- CreateEnum
CREATE TYPE "EstadoUsuario" AS ENUM ('ACTIVO', 'DESACTIVADO');

-- CreateEnum
CREATE TYPE "TipoPrecio" AS ENUM ('MENOR', 'MAYOR');

-- CreateEnum
CREATE TYPE "EstadoReserva" AS ENUM ('PENDIENTE', 'LISTA_ENTREGA', 'COMPLETADA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "OrigenVenta" AS ENUM ('RESERVA', 'MOSTRADOR');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('EFECTIVO', 'QR', 'OTRO');

-- CreateEnum
CREATE TYPE "TipoMovimientoInventario" AS ENUM ('ENTRADA', 'AJUSTE', 'RESERVA', 'LIBERACION_RESERVA', 'VENTA');

-- CreateEnum
CREATE TYPE "TipoNotificacion" AS ENUM ('STOCK_BAJO', 'STOCK_AGOTADO', 'RESERVA_NUEVA');

-- CreateEnum
CREATE TYPE "PrioridadNotificacion" AS ENUM ('ALTA', 'MEDIA', 'BAJA');

-- CreateTable
CREATE TABLE "Sucursal" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "ciudad" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "mapsUrl" TEXT,
    "latitud" DECIMAL(9,6),
    "longitud" DECIMAL(9,6),
    "zonaHoraria" TEXT NOT NULL DEFAULT 'America/La_Paz',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadaEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sucursal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HorarioSucursal" (
    "id" UUID NOT NULL,
    "sucursalId" UUID NOT NULL,
    "diaSemana" INTEGER NOT NULL,
    "horaApertura" VARCHAR(5) NOT NULL,
    "horaCierre" VARCHAR(5) NOT NULL,
    "cerrado" BOOLEAN NOT NULL DEFAULT false,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HorarioSucursal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "telefono" TEXT,
    "rol" "RolUsuario" NOT NULL,
    "estado" "EstadoUsuario" NOT NULL DEFAULT 'ACTIVO',
    "sucursalId" UUID,
    "ultimoAccesoEn" TIMESTAMP(3),
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadaEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sesion" (
    "id" UUID NOT NULL,
    "usuarioId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "navegador" TEXT,
    "ip" TEXT,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoUsoEn" TIMESTAMP(3),

    CONSTRAINT "Sesion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvitacionUsuario" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "rol" "RolUsuario" NOT NULL,
    "sucursalId" UUID,
    "tokenHash" TEXT NOT NULL,
    "invitadoPorId" UUID NOT NULL,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "usadaEn" TIMESTAMP(3),
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InvitacionUsuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descripcion" TEXT,
    "imagenUrl" TEXT,
    "cloudinaryPublicId" TEXT,
    "imagenAlt" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadaEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Producto" (
    "id" UUID NOT NULL,
    "categoriaId" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sku" TEXT,
    "descripcion" TEXT,
    "unidadMedida" TEXT NOT NULL DEFAULT 'UNIDAD',
    "precioMenor" DECIMAL(12,2) NOT NULL,
    "precioMayor" DECIMAL(12,2) NOT NULL,
    "cantidadMinimaMayor" INTEGER NOT NULL DEFAULT 1,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMP(3),
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadaEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductoImagen" (
    "id" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "cloudinaryPublicId" TEXT NOT NULL,
    "secureUrl" TEXT NOT NULL,
    "ancho" INTEGER,
    "alto" INTEGER,
    "formato" TEXT,
    "textoAlternativo" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductoImagen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inventario" (
    "id" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "sucursalId" UUID NOT NULL,
    "stockActual" INTEGER NOT NULL DEFAULT 0,
    "stockReservado" INTEGER NOT NULL DEFAULT 0,
    "stockMinimo" INTEGER NOT NULL DEFAULT 0,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Inventario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reserva" (
    "id" UUID NOT NULL,
    "codigo" TEXT NOT NULL,
    "sucursalId" UUID NOT NULL,
    "vendedorId" UUID,
    "clienteNombre" TEXT NOT NULL,
    "clienteTelefono" TEXT NOT NULL,
    "estado" "EstadoReserva" NOT NULL DEFAULT 'PENDIENTE',
    "total" DECIMAL(12,2) NOT NULL,
    "moneda" TEXT NOT NULL DEFAULT 'BOB',
    "notas" TEXT,
    "motivoCancelacion" TEXT,
    "listaEn" TIMESTAMP(3),
    "completadaEn" TIMESTAMP(3),
    "canceladaEn" TIMESTAMP(3),
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadaEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reserva_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReservaItem" (
    "id" UUID NOT NULL,
    "reservaId" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "productoNombre" TEXT NOT NULL,
    "sku" TEXT,
    "cantidad" INTEGER NOT NULL,
    "tipoPrecio" "TipoPrecio" NOT NULL,
    "precioUnitario" DECIMAL(12,2) NOT NULL,
    "cantidadMinimaMayor" INTEGER NOT NULL DEFAULT 1,
    "subtotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "ReservaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Venta" (
    "id" UUID NOT NULL,
    "codigo" TEXT NOT NULL,
    "sucursalId" UUID NOT NULL,
    "vendedorId" UUID NOT NULL,
    "reservaId" UUID,
    "origen" "OrigenVenta" NOT NULL,
    "clienteNombre" TEXT,
    "clienteTelefono" TEXT,
    "metodoPago" "MetodoPago" NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "moneda" TEXT NOT NULL DEFAULT 'BOB',
    "pagadoYEntregadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Venta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VentaItem" (
    "id" UUID NOT NULL,
    "ventaId" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "productoNombre" TEXT NOT NULL,
    "sku" TEXT,
    "cantidad" INTEGER NOT NULL,
    "tipoPrecio" "TipoPrecio" NOT NULL,
    "precioUnitario" DECIMAL(12,2) NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "VentaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MovimientoInventario" (
    "id" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "sucursalId" UUID NOT NULL,
    "usuarioId" UUID,
    "reservaId" UUID,
    "ventaId" UUID,
    "tipo" "TipoMovimientoInventario" NOT NULL,
    "deltaStock" INTEGER NOT NULL,
    "deltaReservado" INTEGER NOT NULL,
    "stockAnterior" INTEGER NOT NULL,
    "stockPosterior" INTEGER NOT NULL,
    "reservadoAnterior" INTEGER NOT NULL,
    "reservadoPosterior" INTEGER NOT NULL,
    "motivo" TEXT,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MovimientoInventario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistorialProducto" (
    "id" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "usuarioId" UUID,
    "accion" TEXT NOT NULL,
    "antes" JSONB,
    "despues" JSONB,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HistorialProducto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActividadUsuario" (
    "id" UUID NOT NULL,
    "usuarioId" UUID,
    "sucursalId" UUID,
    "accion" TEXT NOT NULL,
    "entidadTipo" TEXT,
    "entidadId" TEXT,
    "detalle" JSONB,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActividadUsuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notificacion" (
    "id" UUID NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "prioridad" "PrioridadNotificacion" NOT NULL DEFAULT 'MEDIA',
    "titulo" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "rolDestino" "RolUsuario",
    "usuarioDestinoId" UUID,
    "sucursalId" UUID,
    "productoId" UUID,
    "reservaId" UUID,
    "urlDestino" TEXT,
    "resueltaEn" TIMESTAMP(3),
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notificacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificacionLectura" (
    "notificacionId" UUID NOT NULL,
    "usuarioId" UUID NOT NULL,
    "leidaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NotificacionLectura_pkey" PRIMARY KEY ("notificacionId","usuarioId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Sucursal_slug_key" ON "Sucursal"("slug");

-- CreateIndex
CREATE INDEX "HorarioSucursal_sucursalId_idx" ON "HorarioSucursal"("sucursalId");

-- CreateIndex
CREATE UNIQUE INDEX "HorarioSucursal_sucursalId_diaSemana_key" ON "HorarioSucursal"("sucursalId", "diaSemana");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Usuario_sucursalId_idx" ON "Usuario"("sucursalId");

-- CreateIndex
CREATE INDEX "Usuario_rol_estado_idx" ON "Usuario"("rol", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "Sesion_tokenHash_key" ON "Sesion"("tokenHash");

-- CreateIndex
CREATE INDEX "Sesion_usuarioId_idx" ON "Sesion"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "InvitacionUsuario_tokenHash_key" ON "InvitacionUsuario"("tokenHash");

-- CreateIndex
CREATE INDEX "InvitacionUsuario_email_idx" ON "InvitacionUsuario"("email");

-- CreateIndex
CREATE INDEX "InvitacionUsuario_sucursalId_idx" ON "InvitacionUsuario"("sucursalId");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nombre_key" ON "Categoria"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_slug_key" ON "Categoria"("slug");

-- CreateIndex
CREATE INDEX "Categoria_activo_orden_idx" ON "Categoria"("activo", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "Producto_slug_key" ON "Producto"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Producto_sku_key" ON "Producto"("sku");

-- CreateIndex
CREATE INDEX "Producto_categoriaId_activo_idx" ON "Producto"("categoriaId", "activo");

-- CreateIndex
CREATE INDEX "Producto_activo_idx" ON "Producto"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "ProductoImagen_cloudinaryPublicId_key" ON "ProductoImagen"("cloudinaryPublicId");

-- CreateIndex
CREATE INDEX "ProductoImagen_productoId_idx" ON "ProductoImagen"("productoId");

-- CreateIndex
CREATE INDEX "Inventario_sucursalId_idx" ON "Inventario"("sucursalId");

-- CreateIndex
CREATE UNIQUE INDEX "Inventario_productoId_sucursalId_key" ON "Inventario"("productoId", "sucursalId");

-- CreateIndex
CREATE UNIQUE INDEX "Reserva_codigo_key" ON "Reserva"("codigo");

-- CreateIndex
CREATE INDEX "Reserva_sucursalId_estado_creadaEn_idx" ON "Reserva"("sucursalId", "estado", "creadaEn");

-- CreateIndex
CREATE INDEX "Reserva_vendedorId_idx" ON "Reserva"("vendedorId");

-- CreateIndex
CREATE INDEX "ReservaItem_reservaId_idx" ON "ReservaItem"("reservaId");

-- CreateIndex
CREATE INDEX "ReservaItem_productoId_idx" ON "ReservaItem"("productoId");

-- CreateIndex
CREATE UNIQUE INDEX "Venta_codigo_key" ON "Venta"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Venta_reservaId_key" ON "Venta"("reservaId");

-- CreateIndex
CREATE INDEX "Venta_sucursalId_vendedorId_creadaEn_idx" ON "Venta"("sucursalId", "vendedorId", "creadaEn");

-- CreateIndex
CREATE INDEX "Venta_reservaId_idx" ON "Venta"("reservaId");

-- CreateIndex
CREATE INDEX "Venta_creadaEn_idx" ON "Venta"("creadaEn");

-- CreateIndex
CREATE INDEX "VentaItem_ventaId_idx" ON "VentaItem"("ventaId");

-- CreateIndex
CREATE INDEX "VentaItem_productoId_idx" ON "VentaItem"("productoId");

-- CreateIndex
CREATE INDEX "MovimientoInventario_productoId_sucursalId_creadaEn_idx" ON "MovimientoInventario"("productoId", "sucursalId", "creadaEn");

-- CreateIndex
CREATE INDEX "MovimientoInventario_sucursalId_creadaEn_idx" ON "MovimientoInventario"("sucursalId", "creadaEn");

-- CreateIndex
CREATE INDEX "HistorialProducto_productoId_creadaEn_idx" ON "HistorialProducto"("productoId", "creadaEn");

-- CreateIndex
CREATE INDEX "ActividadUsuario_usuarioId_creadaEn_idx" ON "ActividadUsuario"("usuarioId", "creadaEn");

-- CreateIndex
CREATE INDEX "ActividadUsuario_sucursalId_creadaEn_idx" ON "ActividadUsuario"("sucursalId", "creadaEn");

-- CreateIndex
CREATE INDEX "Notificacion_rolDestino_sucursalId_creadaEn_idx" ON "Notificacion"("rolDestino", "sucursalId", "creadaEn");

-- CreateIndex
CREATE INDEX "Notificacion_usuarioDestinoId_idx" ON "Notificacion"("usuarioDestinoId");

-- CreateIndex
CREATE INDEX "Notificacion_resueltaEn_idx" ON "Notificacion"("resueltaEn");

-- CreateIndex
CREATE INDEX "NotificacionLectura_usuarioId_idx" ON "NotificacionLectura"("usuarioId");

-- AddForeignKey
ALTER TABLE "HorarioSucursal" ADD CONSTRAINT "HorarioSucursal_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sesion" ADD CONSTRAINT "Sesion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvitacionUsuario" ADD CONSTRAINT "InvitacionUsuario_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvitacionUsuario" ADD CONSTRAINT "InvitacionUsuario_invitadoPorId_fkey" FOREIGN KEY ("invitadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoImagen" ADD CONSTRAINT "ProductoImagen_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inventario" ADD CONSTRAINT "Inventario_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inventario" ADD CONSTRAINT "Inventario_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_vendedorId_fkey" FOREIGN KEY ("vendedorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaItem" ADD CONSTRAINT "ReservaItem_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaItem" ADD CONSTRAINT "ReservaItem_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venta" ADD CONSTRAINT "Venta_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venta" ADD CONSTRAINT "Venta_vendedorId_fkey" FOREIGN KEY ("vendedorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venta" ADD CONSTRAINT "Venta_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VentaItem" ADD CONSTRAINT "VentaItem_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "Venta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VentaItem" ADD CONSTRAINT "VentaItem_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoInventario" ADD CONSTRAINT "MovimientoInventario_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoInventario" ADD CONSTRAINT "MovimientoInventario_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoInventario" ADD CONSTRAINT "MovimientoInventario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoInventario" ADD CONSTRAINT "MovimientoInventario_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoInventario" ADD CONSTRAINT "MovimientoInventario_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "Venta"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialProducto" ADD CONSTRAINT "HistorialProducto_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialProducto" ADD CONSTRAINT "HistorialProducto_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActividadUsuario" ADD CONSTRAINT "ActividadUsuario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActividadUsuario" ADD CONSTRAINT "ActividadUsuario_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_usuarioDestinoId_fkey" FOREIGN KEY ("usuarioDestinoId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificacionLectura" ADD CONSTRAINT "NotificacionLectura_notificacionId_fkey" FOREIGN KEY ("notificacionId") REFERENCES "Notificacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificacionLectura" ADD CONSTRAINT "NotificacionLectura_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- =============================================================================
-- Restricciones CHECK (reglas de negocio que Prisma no expresa en el esquema)
-- =============================================================================

-- Precios: no negativos y el precio mayorista nunca supera al minorista.
ALTER TABLE "Producto"
  ADD CONSTRAINT "Producto_precioMenor_no_negativo" CHECK ("precioMenor" >= 0),
  ADD CONSTRAINT "Producto_precioMayor_no_negativo" CHECK ("precioMayor" >= 0),
  ADD CONSTRAINT "Producto_precioMayor_le_precioMenor" CHECK ("precioMayor" <= "precioMenor"),
  ADD CONSTRAINT "Producto_cantidadMinimaMayor_positiva" CHECK ("cantidadMinimaMayor" > 0);

-- Inventario: valores no negativos y el stock reservado nunca supera al actual.
ALTER TABLE "Inventario"
  ADD CONSTRAINT "Inventario_stockActual_no_negativo" CHECK ("stockActual" >= 0),
  ADD CONSTRAINT "Inventario_stockReservado_no_negativo" CHECK ("stockReservado" >= 0),
  ADD CONSTRAINT "Inventario_stockReservado_le_stockActual" CHECK ("stockReservado" <= "stockActual");

-- Las cantidades de los artÃ­culos siempre son mayores que cero.
ALTER TABLE "ReservaItem"
  ADD CONSTRAINT "ReservaItem_cantidad_positiva" CHECK ("cantidad" > 0);

ALTER TABLE "VentaItem"
  ADD CONSTRAINT "VentaItem_cantidad_positiva" CHECK ("cantidad" > 0);

-- =============================================================================
-- Ãndices parciales (garantÃ­as que un Ã­ndice normal no puede expresar)
-- =============================================================================

-- Una sola imagen principal por producto.
CREATE UNIQUE INDEX "ProductoImagen_principal_unico"
  ON "ProductoImagen" ("productoId")
  WHERE "esPrincipal" = true;

-- No se duplican alertas de stock mientras exista una sin resolver para el
-- mismo producto y sucursal.
CREATE UNIQUE INDEX "Notificacion_alerta_stock_unica"
  ON "Notificacion" ("productoId", "sucursalId")
  WHERE "tipo" IN ('STOCK_BAJO', 'STOCK_AGOTADO') AND "resueltaEn" IS NULL;
