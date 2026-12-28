export interface Product {
	id: number;
	name: string;
	description: string;
	priceCents: number;
	stock: number;
	imageUrl: string | null;
}

export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export interface OrderItem {
	productId: number;
	productName: string;
	unitPriceCents: number;
	quantity: number;
	lineTotalCents: number;
}

export interface Order {
	id: number;
	status: OrderStatus;
	customer: { name: string; email: string };
	subtotalCents: number;
	shippingCents: number;
	totalCents: number;
	createdAt: string;
	items: OrderItem[];
}

// The client sends ONLY ids and quantities. The server decides every price.
export interface CreateOrderPayload {
	customer: { name: string; email: string };
	items: { productId: number; quantity: number }[];
}

// Name, price and stock are a snapshot taken when the item was added, used for display
// and for capping the quantity. The server re-checks everything when the order is placed.
export interface CartItem {
	productId: number;
	name: string;
	priceCents: number;
	imageUrl: string | null;
	stock: number;
	quantity: number;
}
