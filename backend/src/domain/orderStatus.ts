export const ORDER_STATUSES = ['pending', 'paid', 'cancelled'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

// paid and cancelled are final
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
	pending: ['paid', 'cancelled'],
	paid: [],
	cancelled: [],
};

export const canTransition = (from: OrderStatus, to: OrderStatus): boolean =>
	ALLOWED_TRANSITIONS[from].includes(to);
