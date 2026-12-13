// Seed idempotente de AMERICANS FINEX.
//
// Registra: las ocho categorías oficiales, las dos sucursales con sus horarios
// y el primer administrador (credenciales desde variables de entorno).
//
// Se ejecuta con: npm run db:seed

import { PrismaClient } from "@prisma/client";
import { CATEGORIAS, SUCURSALES, HORARIO_GENERAL } from "./seed-data.js";
import { cifrarContrasena } from "../src/server/auth/hash.js";

// Carga el archivo .env del proyecto (Node 20.12+ / 24).
try {
  process.loadEnvFile();
} catch {
  // No hay .env; se usan las variables de entorno del sistema si existen.
}

const db = new PrismaClient();

async function main() {
  // 1. Categorías (idempotente por slug).
  for (const categoria of CATEGORIAS) {
    await db.categoria.upsert({
      where: { slug: categoria.slug },
      update: { nombre: categoria.nombre, orden: categoria.orden, activo: true },
      create: categoria,
    });
  }
  console.log(`Categorías registradas: ${CATEGORIAS.length}`);

  // 2. Sucursales y sus horarios.
  for (const sucursal of SUCURSALES) {
    const registrada = await db.sucursal.upsert({
      where: { slug: sucursal.slug },
      update: sucursal,
      create: sucursal,
    });

    for (const horario of HORARIO_GENERAL) {
      await db.horarioSucursal.upsert({
        where: {
          sucursalId_diaSemana: {
            sucursalId: registrada.id,
            diaSemana: horario.diaSemana,
          },
        },
        update: horario,
        create: { ...horario, sucursalId: registrada.id },
      });
    }
    console.log(`Sucursal "${sucursal.nombre}" lista con ${HORARIO_GENERAL.length} horarios.`);
  }

  // 3. Primer administrador (bootstrap).
  const email = process.env.ADMIN_EMAIL;
  const contrasena = process.env.ADMIN_CONTRASENA;

  if (email && contrasena) {
    const passwordHash = await cifrarContrasena(contrasena);
    const admin = await db.usuario.upsert({
      where: { email },
      update: {},
      create: {
        nombre: process.env.ADMIN_NOMBRE || "Administrador",
        email,
        passwordHash,
        rol: "ADMIN",
      },
    });
    console.log(`Administrador disponible: ${admin.email}`);
  } else {
    console.warn(
      "AVISO: ADMIN_EMAIL o ADMIN_CONTRASENA no están definidos; no se creó ningún administrador.",
    );
  }
}

main()
  .catch((error) => {
    console.error("Error durante el seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
