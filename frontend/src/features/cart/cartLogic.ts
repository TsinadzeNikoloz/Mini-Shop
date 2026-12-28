import type { CartItem, Product } from '../../types';

// Pure cart rules. A line can never go above the stock we last saw for the product.

export const addItem = (
	items: CartItem[],
	product: Product,
	quantity = 1,
): CartItem[] => {
	if (product.stock < 1) return items;

	const existing = items.find((item) => item.productId === product.id);
	const wanted = (existing?.quantity ?? 0) + quantity;
	const updated: CartItem = {
		productId: product.id,
		name: product.name,
		priceCents: product.priceCents,
		imageUrl: product.imageUrl,
		stock: product.stock,
		quantity: Math.min(wanted, product.stock),
	};

	return existing
		? items.map((item) => (item.productId === product.id ? updated : item))
		: [...items, updated];
};

export const removeItem = (items: CartItem[], productId: number): CartItem[] =>
	items.filter((item) => item.productId !== productId);

export const setQuantity = (
	items: CartItem[],
	productId: number,
	quantity: number,
): CartItem[] => {
	if (quantity < 1) return removeItem(items, productId);
	return items.map((item) =>
		item.productId === productId
			? { ...item, quantity: Math.min(quantity, item.stock) }
			: item,
	);
};

export const countItems = (items: CartItem[]): number =>
	items.reduce((sum, item) => sum + item.quantity, 0);
