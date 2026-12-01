import { PrismaClient } from "@prisma/client";
import { prepareDatabaseUrl } from "./dburl";

const g = globalThis as unknown as { prisma?: PrismaClient };
const url = prepareDatabaseUrl(process.env.DATABASE_URL);
export const db = g.prisma ?? new PrismaClient(url ? { datasources: { db: { url } } } : undefined);
if (process.env.NODE_ENV !== "production") g.prisma = db;
