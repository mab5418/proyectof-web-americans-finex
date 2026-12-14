-- Simplificación del producto: un único precio y procedencia.
--
-- 1. "precioMenor" pasa a llamarse "precio" (conserva los valores existentes).
-- 2. Se agrega "procedencia".
-- 3. "precioMayor" y "cantidadMinimaMayor" salen del modelo de la aplicación.
--    Para no borrar datos existentes se conservan como columnas "Legado"
--    (no las usa el código y no aparecen en schema.prisma).
-- 4. Las líneas históricas de reservas y ventas conservan sus snapshots.

ALTER TABLE "Producto" RENAME COLUMN "precioMenor" TO "precio";
ALTER TABLE "Producto" RENAME COLUMN "precioMayor" TO "precioMayorLegado";
ALTER TABLE "Producto" RENAME COLUMN "cantidadMinimaMayor" TO "cantidadMinimaMayorLegado";

ALTER TABLE "Producto" ADD COLUMN "procedencia" TEXT;

ALTER TABLE "Producto" DROP CONSTRAINT IF EXISTS "Producto_precioMenor_no_negativo";
ALTER TABLE "Producto" DROP CONSTRAINT IF EXISTS "Producto_precioMayor_no_negativo";
ALTER TABLE "Producto" DROP CONSTRAINT IF EXISTS "Producto_precioMayor_le_precioMenor";
ALTER TABLE "Producto" DROP CONSTRAINT IF EXISTS "Producto_cantidadMinimaMayor_positiva";

ALTER TABLE "Producto" ADD CONSTRAINT "Producto_precio_no_negativo" CHECK ("precio" >= 0);

-- Unidades exactas del catálogo: Pza, rollo, caja, docena, unidad.
UPDATE "Producto" SET "unidadMedida" = 'unidad' WHERE lower("unidadMedida") = 'unidad';
ALTER TABLE "Producto" ALTER COLUMN "unidadMedida" SET DEFAULT 'unidad';
