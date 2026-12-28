import type { DbClient } from '../db/prisma.js';

export const findAll = (db: DbClient) =>
	db.product.findMany({ orderBy: { id: 'asc' } });

export const findById = (db: DbClient, id: number) =>
	db.product.findUnique({ where: { id } });

export const findByIds = (db: DbClient, ids: number[]) =>
	db.product.findMany({ where: { id: { in: ids } } });

// Check and decrement in ONE statement: MySQL locks the row, so two buyers of the
// last unit can never both succeed. Returns the number of rows changed (0 = not enough stock).
export const decrementStock = (db: DbClient, id: number, quantity: number) =>
	db.$executeRaw`UPDATE products SET stock = stock - ${quantity} WHERE id = ${id} AND stock >= ${quantity}`;

export const incrementStock = (db: DbClient, id: number, quantity: number) =>
	db.$executeRaw`UPDATE products SET stock = stock + ${quantity} WHERE id = ${id}`;
