// Cliente Prisma singleton.
//
// Se reutiliza una única instancia de PrismaClient para toda la aplicación. En
// desarrollo se guarda en `globalThis` para que el recargado en caliente de
// Next.js no cree una conexión nueva en cada cambio.

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
