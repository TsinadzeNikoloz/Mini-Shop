import type { Prisma } from '@prisma/client';
import type { DbClient } from '../db/prisma.js';
import type { OrderStatus } from '../domain/orderStatus.js';

export type OrderWithItems = Prisma.OrderGetPayload<{
	include: { items: true };
}>;

export interface NewOrder {
	customerName: string;
	customerEmail: string;
	subtotalCents: number;
	shippingCents: number;
	totalCents: number;
	items: {
		productId: number;
		productName: string;
		unitPriceCents: number;
		quantity: number;
		lineTotalCents: number;
	}[];
}

export const create = (
	db: DbClient,
	{ items, ...order }: NewOrder,
): Promise<OrderWithItems> =>
	db.order.create({
		data: { ...order, items: { create: items } },
		include: { items: { orderBy: { productId: 'asc' } } },
	});

export const findById = (
	db: DbClient,
	id: number,
): Promise<OrderWithItems | null> =>
	db.order.findUnique({
		where: { id },
		include: { items: { orderBy: { productId: 'asc' } } },
	});

// Locks the order row until the transaction ends, so concurrent status changes
// on the same order run one after another instead of both seeing "pending"
export const lockStatusById = async (
	db: DbClient,
	id: number,
): Promise<OrderStatus | null> => {
	const rows = await db.$queryRaw<
		{ status: OrderStatus }[]
	>`SELECT status FROM orders WHERE id = ${id} FOR UPDATE`;
	return rows[0]?.status ?? null;
};

export const updateStatus = (db: DbClient, id: number, status: OrderStatus) =>
	db.order.update({ where: { id }, data: { status } });
