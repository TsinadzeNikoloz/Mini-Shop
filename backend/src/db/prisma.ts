import { PrismaClient, type Prisma } from '@prisma/client';
import { config } from '../config.js';

// Repositories accept either the normal client or a transaction client
export type DbClient = PrismaClient | Prisma.TransactionClient;

const prisma = new PrismaClient({
	datasources: { db: { url: config.databaseUrl } },
});

export default prisma;
