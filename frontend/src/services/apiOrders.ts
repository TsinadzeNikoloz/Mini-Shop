import type { CreateOrderPayload, Order } from '../types';
import apiClient from './apiClient';

// ----- CREATE ORDER -----
export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
	const { data } = await apiClient.post('/orders', payload);
	return data.data as Order;
}

// ----- UPDATE ORDER STATUS -----
export async function updateOrderStatus(
	id: number,
	status: 'paid' | 'cancelled',
): Promise<Order> {
	const { data } = await apiClient.patch(`/orders/${id}/status`, { status });
	return data.data as Order;
}

// ----- GET ORDER -----
export async function getOrder(id: number): Promise<Order> {
	const { data } = await apiClient.get(`/orders/${id}`);
	return data.data as Order;
}
