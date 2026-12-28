export interface OrderItemInput {
	productId: number;
	quantity: number;
}

// Merges duplicate products and sorts by id. Every order then locks its product
// rows in the same ascending order, so two concurrent orders can never deadlock.
export const mergeItems = (items: OrderItemInput[]): OrderItemInput[] => {
	const quantities = new Map<number, number>();
	for (const { productId, quantity } of items) {
		quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
	}
	return [...quantities]
		.map(([productId, quantity]) => ({ productId, quantity }))
		.sort((a, b) => a.productId - b.productId);
};
