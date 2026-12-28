import { describe, expect, it } from 'vitest';
import {
	addItem,
	countItems,
	removeItem,
	setQuantity,
} from '../src/features/cart/cartLogic';
import type { CartItem, Product } from '../src/types';

const product = (overrides: Partial<Product> = {}): Product => ({
	id: 1,
	name: 'Lamp',
	description: 'A lamp',
	priceCents: 1000,
	stock: 5,
	imageUrl: null,
	...overrides,
});

const cartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
	productId: 1,
	name: 'Lamp',
	priceCents: 1000,
	imageUrl: null,
	stock: 5,
	quantity: 1,
	...overrides,
});

describe('addItem', () => {
	it('adds a new product with quantity 1', () => {
		expect(addItem([], product())).toEqual([cartItem({ quantity: 1 })]);
	});

	it('increases the quantity of a product already in the cart', () => {
		const items = addItem([cartItem({ quantity: 2 })], product());
		expect(items).toHaveLength(1);
		expect(items[0].quantity).toBe(3);
	});

	it('never goes above the available stock', () => {
		const items = addItem([cartItem({ quantity: 5 })], product({ stock: 5 }));
		expect(items[0].quantity).toBe(5);
	});

	it('does not add a product that is out of stock', () => {
		expect(addItem([], product({ stock: 0 }))).toEqual([]);
	});

	it('refreshes the stored price and stock from the product', () => {
		const items = addItem(
			[cartItem({ priceCents: 900, stock: 9 })],
			product({ priceCents: 1000, stock: 4 }),
		);
		expect(items[0]).toMatchObject({ priceCents: 1000, stock: 4 });
	});
});

describe('setQuantity', () => {
	it('sets the quantity of one line', () => {
		expect(setQuantity([cartItem()], 1, 3)[0].quantity).toBe(3);
	});

	it('caps the quantity at the line stock', () => {
		expect(setQuantity([cartItem({ stock: 4 })], 1, 10)[0].quantity).toBe(4);
	});

	it('removes the line when the quantity drops below 1', () => {
		expect(setQuantity([cartItem()], 1, 0)).toEqual([]);
	});

	it('leaves other lines alone', () => {
		const items = [cartItem(), cartItem({ productId: 2, quantity: 2 })];
		expect(setQuantity(items, 1, 3)[1].quantity).toBe(2);
	});
});

describe('removeItem / countItems', () => {
	it('removes only the requested product', () => {
		const items = [cartItem(), cartItem({ productId: 2 })];
		expect(removeItem(items, 1).map((item) => item.productId)).toEqual([2]);
	});

	it('counts the total number of units', () => {
		const items = [
			cartItem({ quantity: 2 }),
			cartItem({ productId: 2, quantity: 3 }),
		];
		expect(countItems(items)).toBe(5);
	});
});
