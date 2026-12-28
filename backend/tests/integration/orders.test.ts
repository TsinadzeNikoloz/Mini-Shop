import { describe, expect, it } from 'vitest';
import prisma from '../../src/db/prisma.js';
import {
	api,
	createProduct,
	customer,
	getStock,
	placeOrder,
	useCleanDatabase,
} from '../helpers.js';

useCleanDatabase();

describe('POST /api/orders', () => {
	it('creates an order with correct totals, persists it and decrements stock', async () => {
		const a = await createProduct({ name: 'A', priceCents: 1000, stock: 10 });
		const b = await createProduct({ name: 'B', priceCents: 250, stock: 5 });

		const res = await placeOrder([
			{ productId: a.id, quantity: 2 },
			{ productId: b.id, quantity: 2 },
		]);

		expect(res.status).toBe(201);
		expect(res.body.data).toMatchObject({
			status: 'pending',
			customer,
			subtotalCents: 2500,
			shippingCents: 500,
			totalCents: 3000,
		});

		const saved = await prisma.order.findUniqueOrThrow({
			where: { id: res.body.data.id },
			include: { items: { orderBy: { productId: 'asc' } } },
		});
		expect(saved).toMatchObject({
			customerName: customer.name,
			customerEmail: customer.email,
			totalCents: 3000,
		});
		expect(saved.items).toMatchObject([
			{
				productName: 'A',
				unitPriceCents: 1000,
				quantity: 2,
				lineTotalCents: 2000,
			},
			{
				productName: 'B',
				unitPriceCents: 250,
				quantity: 2,
				lineTotalCents: 500,
			},
		]);

		expect(await getStock(a.id)).toBe(8);
		expect(await getStock(b.id)).toBe(3);
	});

	it('makes shipping free when the subtotal reaches the threshold', async () => {
		const product = await createProduct({ priceCents: 2500 });

		const res = await placeOrder([{ productId: product.id, quantity: 2 }]);

		expect(res.status).toBe(201);
		expect(res.body.data).toMatchObject({
			subtotalCents: 5000,
			shippingCents: 0,
			totalCents: 5000,
		});
	});

	it('ignores prices and totals sent by the client', async () => {
		const product = await createProduct({ priceCents: 1000 });

		const res = await api.post('/api/orders').send({
			customer,
			totalCents: 1,
			subtotalCents: 1,
			items: [
				{
					productId: product.id,
					quantity: 1,
					priceCents: 1,
					unitPriceCents: 1,
				},
			],
		});

		expect(res.status).toBe(201);
		expect(res.body.data).toMatchObject({
			subtotalCents: 1000,
			shippingCents: 500,
			totalCents: 1500,
		});
		expect(res.body.data.items[0].unitPriceCents).toBe(1000);
	});

	it('merges duplicate product ids into one line', async () => {
		const product = await createProduct({ stock: 10 });

		const res = await placeOrder([
			{ productId: product.id, quantity: 1 },
			{ productId: product.id, quantity: 2 },
		]);

		expect(res.status).toBe(201);
		expect(res.body.data.items).toHaveLength(1);
		expect(res.body.data.items[0].quantity).toBe(3);
		expect(await getStock(product.id)).toBe(7);
	});

	it('returns 409 with the available stock and saves nothing when stock is too low', async () => {
		const enough = await createProduct({ name: 'Enough', stock: 10 });
		const scarce = await createProduct({ name: 'Scarce', stock: 1 });

		const res = await placeOrder([
			{ productId: enough.id, quantity: 2 },
			{ productId: scarce.id, quantity: 3 },
		]);

		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe('INSUFFICIENT_STOCK');
		expect(res.body.error.details.products).toEqual([
			{ productId: scarce.id, name: 'Scarce', requested: 3, available: 1 },
		]);

		expect(await prisma.order.count()).toBe(0);
		expect(await prisma.orderItem.count()).toBe(0);
		// The stock taken from "Enough" before the failure was rolled back
		expect(await getStock(enough.id)).toBe(10);
		expect(await getStock(scarce.id)).toBe(1);
	});

	it('returns 404 when a product does not exist', async () => {
		const res = await placeOrder([{ productId: 999999, quantity: 1 }]);

		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe('PRODUCT_NOT_FOUND');
		expect(await prisma.order.count()).toBe(0);
	});

	it.each([
		['quantity is zero', { items: [{ productId: 1, quantity: 0 }] }],
		[
			'quantity is not an integer',
			{ items: [{ productId: 1, quantity: 1.5 }] },
		],
		['quantity is a string', { items: [{ productId: 1, quantity: '2' }] }],
		['there are no items', { items: [] }],
		['the email is invalid', { customer: { name: 'Ada', email: 'nope' } }],
		[
			'the customer name is empty',
			{ customer: { name: ' ', email: 'a@b.co' } },
		],
	])('returns 400 when %s', async (_name, override) => {
		const res = await api
			.post('/api/orders')
			.send({ customer, items: [{ productId: 1, quantity: 1 }], ...override });

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('VALIDATION_ERROR');
		expect(Array.isArray(res.body.error.details)).toBe(true);
	});

	it('returns 400 for a malformed JSON body', async () => {
		const res = await api
			.post('/api/orders')
			.set('Content-Type', 'application/json')
			.send('{"customer":');

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('INVALID_JSON');
	});

	it('lets exactly one of several concurrent orders buy the last unit', async () => {
		const product = await createProduct({ stock: 1 });

		const results = await Promise.all(
			Array.from({ length: 5 }, () =>
				placeOrder([{ productId: product.id, quantity: 1 }]),
			),
		);

		const statuses = results.map((res) => res.status).sort();
		expect(statuses).toEqual([201, 409, 409, 409, 409]);
		expect(await getStock(product.id)).toBe(0);
		expect(await prisma.order.count()).toBe(1);
	});

	it('never sells more than the stock under heavy concurrency', async () => {
		const product = await createProduct({ stock: 3 });

		const results = await Promise.all(
			Array.from({ length: 10 }, () =>
				placeOrder([{ productId: product.id, quantity: 1 }]),
			),
		);

		expect(results.filter((res) => res.status === 201)).toHaveLength(3);
		expect(await getStock(product.id)).toBe(0);
		expect(await prisma.order.count()).toBe(3);
	});

	it('does not deadlock when orders list the same products in opposite order', async () => {
		const a = await createProduct({ stock: 20 });
		const b = await createProduct({ stock: 20 });

		const results = await Promise.all(
			Array.from({ length: 10 }, (_, i) =>
				placeOrder(
					i % 2 === 0
						? [
								{ productId: a.id, quantity: 1 },
								{ productId: b.id, quantity: 1 },
							]
						: [
								{ productId: b.id, quantity: 1 },
								{ productId: a.id, quantity: 1 },
							],
				),
			),
		);

		expect(results.every((res) => res.status === 201)).toBe(true);
		expect(await getStock(a.id)).toBe(10);
		expect(await getStock(b.id)).toBe(10);
	});
});

describe('GET /api/orders/:id', () => {
	it('returns the order with its items', async () => {
		const product = await createProduct({ name: 'Lamp', priceCents: 1200 });
		const created = await placeOrder([{ productId: product.id, quantity: 2 }]);

		const res = await api.get(`/api/orders/${created.body.data.id}`);

		expect(res.status).toBe(200);
		expect(res.body.data).toMatchObject({
			id: created.body.data.id,
			status: 'pending',
			totalCents: 2900,
			items: [{ productName: 'Lamp', quantity: 2, lineTotalCents: 2400 }],
		});
	});

	it('returns 404 for an unknown order', async () => {
		const res = await api.get('/api/orders/999999');

		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe('ORDER_NOT_FOUND');
	});
});

describe('PATCH /api/orders/:id/status', () => {
	const createPendingOrder = async (quantity = 2) => {
		const product = await createProduct({ stock: 10 });
		const res = await placeOrder([{ productId: product.id, quantity }]);
		return { product, orderId: res.body.data.id as number };
	};

	const setStatus = (orderId: number, status: string) =>
		api.patch(`/api/orders/${orderId}/status`).send({ status });

	it('marks a pending order as paid', async () => {
		const { orderId } = await createPendingOrder();

		const res = await setStatus(orderId, 'paid');

		expect(res.status).toBe(200);
		expect(res.body.data.status).toBe('paid');
	});

	it('cancels a pending order and restocks its items', async () => {
		const { product, orderId } = await createPendingOrder(2);
		expect(await getStock(product.id)).toBe(8);

		const res = await setStatus(orderId, 'cancelled');

		expect(res.status).toBe(200);
		expect(res.body.data.status).toBe('cancelled');
		expect(await getStock(product.id)).toBe(10);
	});

	it('rejects changes out of a final status', async () => {
		const { product, orderId } = await createPendingOrder(2);
		await setStatus(orderId, 'cancelled');

		const res = await setStatus(orderId, 'paid');

		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe('INVALID_TRANSITION');
		expect(await getStock(product.id)).toBe(10);
	});

	it('does not allow cancelling a paid order', async () => {
		const { product, orderId } = await createPendingOrder(2);
		await setStatus(orderId, 'paid');

		const res = await setStatus(orderId, 'cancelled');

		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe('INVALID_TRANSITION');
		expect(await getStock(product.id)).toBe(8);
	});

	it('restocks only once when the same order is cancelled concurrently', async () => {
		const { product, orderId } = await createPendingOrder(2);

		const results = await Promise.all([
			setStatus(orderId, 'cancelled'),
			setStatus(orderId, 'cancelled'),
			setStatus(orderId, 'cancelled'),
		]);

		expect(results.map((res) => res.status).sort()).toEqual([200, 409, 409]);
		expect(await getStock(product.id)).toBe(10);
	});

	it('returns 404 for an unknown order', async () => {
		const res = await setStatus(999999, 'paid');

		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe('ORDER_NOT_FOUND');
	});

	it.each(['pending', 'shipped', ''])(
		'returns 400 for the status "%s"',
		async (status) => {
			const { orderId } = await createPendingOrder();

			const res = await setStatus(orderId, status);

			expect(res.status).toBe(400);
			expect(res.body.error.code).toBe('VALIDATION_ERROR');
		},
	);
});
