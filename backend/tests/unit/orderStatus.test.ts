import { describe, expect, it } from 'vitest';
import { canTransition } from '../../src/domain/orderStatus.js';

describe('canTransition', () => {
	it.each([
		['pending', 'paid'],
		['pending', 'cancelled'],
	] as const)('allows %s -> %s', (from, to) => {
		expect(canTransition(from, to)).toBe(true);
	});

	it.each([
		['paid', 'cancelled'],
		['paid', 'pending'],
		['cancelled', 'paid'],
		['cancelled', 'pending'],
		['pending', 'pending'],
	] as const)('rejects %s -> %s', (from, to) => {
		expect(canTransition(from, to)).toBe(false);
	});
});
