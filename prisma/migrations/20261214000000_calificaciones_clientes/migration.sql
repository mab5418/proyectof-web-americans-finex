-- Calificaciones de los clientes sobre el sistema.
-- Las estrellas se limitan a 1-5 también en la base de datos.

CREATE TABLE "CalificacionCliente" (
    "id" UUID NOT NULL,
    "nombreCliente" TEXT NOT NULL,
    "estrellas" INTEGER NOT NULL,
    "comentario" TEXT NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CalificacionCliente_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CalificacionCliente_estrellas_check" CHECK ("estrellas" BETWEEN 1 AND 5)
);

CREATE INDEX "CalificacionCliente_visible_creadaEn_idx"
    ON "CalificacionCliente"("visible", "creadaEn");
