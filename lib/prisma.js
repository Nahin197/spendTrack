import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

// Clean connection string in case it was pasted with surrounding quotes in Vercel
const rawDbUrl = process.env.DATABASE_URL?.trim()?.replace(/^["']|["']$/g, "");

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasources: rawDbUrl ? { db: { url: rawDbUrl } } : undefined,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

// Always reuse singleton across serverless warm invocations
globalForPrisma.prisma = prisma;

export default prisma;
