import { describe, expect, it } from 'vitest';
import { api, createProduct, useCleanDatabase } from '../helpers.js';

useCleanDatabase();

describe('GET /api/products', () => {
	it('lists the products', async () => {
		await createProduct({ name: 'First', priceCents: 1500, stock: 3 });
		await createProduct({ name: 'Second' });

		const res = await api.get('/api/products');

		expect(res.status).toBe(200);
		expect(res.body.data.map((p: { name: string }) => p.name)).toEqual([
			'First',
			'Second',
		]);
		expect(res.body.data[0]).toMatchObject({ priceCents: 1500, stock: 3 });
	});

	it('returns an empty list when there are no products', async () => {
		const res = await api.get('/api/products');

		expect(res.status).toBe(200);
		expect(res.body.data).toEqual([]);
	});
});

describe('GET /api/products/:id', () => {
	it('returns one product', async () => {
		const product = await createProduct({ name: 'Lamp' });

		const res = await api.get(`/api/products/${product.id}`);

		expect(res.status).toBe(200);
		expect(res.body.data).toMatchObject({ id: product.id, name: 'Lamp' });
	});

	it('returns 404 for an unknown product', async () => {
		const res = await api.get('/api/products/999999');

		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe('PRODUCT_NOT_FOUND');
	});

	it('returns 400 for an id that is not a positive integer', async () => {
		const res = await api.get('/api/products/abc');

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('VALIDATION_ERROR');
	});
});

describe('unknown routes', () => {
	it('return 404 in the standard error format', async () => {
		const res = await api.get('/api/nope');

		expect(res.status).toBe(404);
		expect(res.body.error).toMatchObject({ code: 'NOT_FOUND', details: null });
	});
});
