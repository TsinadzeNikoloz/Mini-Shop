import { describe, expect, it } from 'vitest';
import {
	FREE_SHIPPING_THRESHOLD_CENTS,
	SHIPPING_FLAT_CENTS,
	calculateLineTotal,
	calculateShipping,
	calculateSubtotal,
	calculateTotals,
} from '../../src/domain/pricing.js';

describe('pricing', () => {
	it('multiplies unit price by quantity for a line', () => {
		expect(calculateLineTotal({ unitPriceCents: 1999, quantity: 3 })).toBe(
			5997,
		);
	});

	it('sums the line totals into a subtotal', () => {
		const lines = [
			{ unitPriceCents: 1000, quantity: 2 },
			{ unitPriceCents: 250, quantity: 1 },
		];
		expect(calculateSubtotal(lines)).toBe(2250);
	});

	it('charges flat shipping below the free-shipping threshold', () => {
		expect(calculateShipping(FREE_SHIPPING_THRESHOLD_CENTS - 1)).toBe(
			SHIPPING_FLAT_CENTS,
		);
	});

	it('makes shipping free exactly at the threshold and above it', () => {
		expect(calculateShipping(FREE_SHIPPING_THRESHOLD_CENTS)).toBe(0);
		expect(calculateShipping(FREE_SHIPPING_THRESHOLD_CENTS + 1)).toBe(0);
	});

	it('adds shipping to the subtotal for the total', () => {
		expect(calculateTotals([{ unitPriceCents: 1000, quantity: 2 }])).toEqual({
			subtotalCents: 2000,
			shippingCents: 500,
			totalCents: 2500,
		});
	});

	it('does not add shipping to an order that qualifies for free shipping', () => {
		expect(calculateTotals([{ unitPriceCents: 2500, quantity: 2 }])).toEqual({
			subtotalCents: 5000,
			shippingCents: 0,
			totalCents: 5000,
		});
	});
});
