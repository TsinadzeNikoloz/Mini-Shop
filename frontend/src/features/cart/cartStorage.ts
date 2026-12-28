import type { CartItem } from '../../types';

const STORAGE_KEY = 'mini-shop-cart';

const isCartItem = (value: unknown): value is CartItem => {
	if (typeof value !== 'object' || value === null) return false;
	const item = value as Record<string, unknown>;
	return (
		Number.isInteger(item.productId) &&
		typeof item.name === 'string' &&
		Number.isInteger(item.priceCents) &&
		Number.isInteger(item.stock) &&
		Number.isInteger(item.quantity) &&
		(item.quantity as number) > 0
	);
};

// Anything unreadable or tampered with in localStorage just gives an empty cart
export const loadCart = (): CartItem[] => {
	try {
		const parsed: unknown = JSON.parse(
			localStorage.getItem(STORAGE_KEY) ?? '[]',
		);
		return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
	} catch {
		return [];
	}
};

export const saveCart = (items: CartItem[]): void => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};
