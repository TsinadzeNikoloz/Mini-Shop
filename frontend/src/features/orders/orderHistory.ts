// There are no accounts, so "my orders" means the orders placed from this browser:
// we remember their ids in localStorage and fetch each order from the API.
const STORAGE_KEY = 'mini-shop-order-ids';

// Newest first, and never the same order twice
export const addOrderId = (ids: number[], id: number): number[] => [
	id,
	...ids.filter((existing) => existing !== id),
];

export const parseOrderIds = (raw: unknown): number[] =>
	Array.isArray(raw)
		? raw.filter((id): id is number => Number.isInteger(id) && id > 0)
		: [];

export const loadOrderIds = (): number[] => {
	try {
		return parseOrderIds(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
	} catch {
		return [];
	}
};

export const rememberOrderId = (id: number): void => {
	localStorage.setItem(
		STORAGE_KEY,
		JSON.stringify(addOrderId(loadOrderIds(), id)),
	);
};
