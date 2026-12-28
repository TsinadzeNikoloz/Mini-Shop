import { describe, expect, it } from 'vitest';
import { calculateTotals } from '../src/utils/pricing';

describe('calculateTotals (cart estimate)', () => {
	it('adds flat shipping below the free-shipping threshold', () => {
		expect(calculateTotals([{ priceCents: 1000, quantity: 2 }])).toEqual({
			subtotalCents: 2000,
			shippingCents: 500,
			totalCents: 2500,
		});
	});

	it('makes shipping free at exactly 5000 cents', () => {
		expect(calculateTotals([{ priceCents: 2500, quantity: 2 }])).toEqual({
			subtotalCents: 5000,
			shippingCents: 0,
			totalCents: 5000,
		});
	});
});
