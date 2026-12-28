import { describe, expect, it } from 'vitest';
import { mergeItems } from '../../src/domain/orderItems.js';

describe('mergeItems', () => {
	it('adds up the quantities of duplicate products', () => {
		expect(
			mergeItems([
				{ productId: 4, quantity: 1 },
				{ productId: 4, quantity: 2 },
			]),
		).toEqual([{ productId: 4, quantity: 3 }]);
	});

	it('sorts by product id so every order locks rows in the same order', () => {
		const merged = mergeItems([
			{ productId: 9, quantity: 1 },
			{ productId: 2, quantity: 1 },
			{ productId: 5, quantity: 1 },
		]);
		expect(merged.map((item) => item.productId)).toEqual([2, 5, 9]);
	});
});
