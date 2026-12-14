-- Las columnas legado de precio mayorista se conservaron para no perder datos,
-- pero ya no las escribe la aplicación. Deben ser opcionales para que se
-- puedan crear productos nuevos.

ALTER TABLE "Producto" ALTER COLUMN "precioMayorLegado" DROP NOT NULL;
ALTER TABLE "Producto" ALTER COLUMN "precioMayorLegado" SET DEFAULT 0;

ALTER TABLE "Producto" ALTER COLUMN "cantidadMinimaMayorLegado" DROP NOT NULL;
ALTER TABLE "Producto" ALTER COLUMN "cantidadMinimaMayorLegado" SET DEFAULT 1;
