import { afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import prisma from '../src/db/prisma.js';
import { createApp } from '../src/app.js';

export const api = request(createApp());

// Call at the top of an integration test file: empties the tables before every test
export const useCleanDatabase = () => {
	beforeEach(async () => {
		await prisma.orderItem.deleteMany();
		await prisma.order.deleteMany();
		await prisma.product.deleteMany();
	});
	afterAll(async () => {
		await prisma.$disconnect();
	});
};

export const createProduct = (
	overrides: Partial<{ name: string; priceCents: number; stock: number }> = {},
) =>
	prisma.product.create({
		data: {
			name: 'Widget',
			description: 'A test product',
			priceCents: 1000,
			stock: 10,
			...overrides,
		},
	});

export const customer = { name: 'Ada Lovelace', email: 'ada@example.com' };

export const placeOrder = (items: { productId: number; quantity: number }[]) =>
	api.post('/api/orders').send({ customer, items });

export const getStock = async (productId: number) =>
	(await prisma.product.findUniqueOrThrow({ where: { id: productId } })).stock;
