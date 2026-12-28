import { describe, expect, it } from 'vitest';
import { addOrderId, parseOrderIds } from '../src/features/orders/orderHistory';

describe('addOrderId', () => {
	it('puts the newest order first', () => {
		expect(addOrderId([2, 1], 3)).toEqual([3, 2, 1]);
	});

	it('does not list the same order twice', () => {
		expect(addOrderId([3, 2, 1], 2)).toEqual([2, 3, 1]);
	});
});

describe('parseOrderIds', () => {
	it('keeps positive integers', () => {
		expect(parseOrderIds([3, 2, 1])).toEqual([3, 2, 1]);
	});

	it('drops anything that is not a positive integer', () => {
		expect(parseOrderIds([1, '2', 0, -4, 1.5, null, 7])).toEqual([1, 7]);
	});

	it('returns an empty list for data that is not an array', () => {
		expect(parseOrderIds({ id: 1 })).toEqual([]);
		expect(parseOrderIds(null)).toEqual([]);
	});
});
