import prisma from '../db/prisma.js';
import type { DbClient } from '../db/prisma.js';
import { mergeItems } from '../domain/orderItems.js';
import type { OrderItemInput } from '../domain/orderItems.js';
import { canTransition } from '../domain/orderStatus.js';
import type { OrderStatus } from '../domain/orderStatus.js';
import { calculateLineTotal, calculateTotals } from '../domain/pricing.js';
import AppError from '../errors/appError.js';
import * as orderRepository from '../repositories/order.repository.js';
import type { OrderWithItems } from '../repositories/order.repository.js';
import * as productRepository from '../repositories/product.repository.js';
import type { CreateOrderInput } from '../schemas/order.schema.js';

const toOrderResponse = (order: OrderWithItems) => ({
	id: order.id,
	status: order.status,
	customer: { name: order.customerName, email: order.customerEmail },
	subtotalCents: order.subtotalCents,
	shippingCents: order.shippingCents,
	totalCents: order.totalCents,
	createdAt: order.createdAt,
	items: order.items.map((item) => ({
		productId: item.productId,
		productName: item.productName,
		unitPriceCents: item.unitPriceCents,
		quantity: item.quantity,
		lineTotalCents: item.lineTotalCents,
	})),
});

// Called after a stock update touched 0 rows: either the product does not exist (404)
// or it has too little stock (409, with the real numbers so the UI can explain it)
const buildStockError = async (db: DbClient, rejected: OrderItemInput[]) => {
	const products = await productRepository.findByIds(
		db,
		rejected.map((item) => item.productId),
	);
	const byId = new Map(products.map((product) => [product.id, product]));

	const missing = rejected.filter((item) => !byId.has(item.productId));
	if (missing.length) {
		return new AppError(
			404,
			'PRODUCT_NOT_FOUND',
			'Some products do not exist',
			{
				productIds: missing.map((item) => item.productId),
			},
		);
	}

	return new AppError(409, 'INSUFFICIENT_STOCK', 'Not enough stock', {
		products: rejected.map(({ productId, quantity }) => ({
			productId,
			name: byId.get(productId)?.name,
			requested: quantity,
			available: byId.get(productId)?.stock,
		})),
	});
};

export const createOrder = async (input: CreateOrderInput) => {
	const items = mergeItems(input.items);

	// One transaction: if anything throws, every stock change below is rolled back
	const order = await prisma.$transaction(async (tx) => {
		// 1. Take the stock, product by product in ascending id order (no deadlocks)
		const rejected: OrderItemInput[] = [];
		for (const item of items) {
			const updated = await productRepository.decrementStock(
				tx,
				item.productId,
				item.quantity,
			);
			if (updated === 0) rejected.push(item);
		}
		if (rejected.length) throw await buildStockError(tx, rejected);

		// 2. Prices come from the database, never from the request. The rows are
		// locked by step 1, so they cannot change before this order is saved.
		const products = await productRepository.findByIds(
			tx,
			items.map((item) => item.productId),
		);
		const byId = new Map(products.map((product) => [product.id, product]));

		const lines = items.map(({ productId, quantity }) => {
			// Step 1 succeeded for every id, so the product exists
			const product = byId.get(productId)!;
			const line = { unitPriceCents: product.priceCents, quantity };
			return {
				...line,
				productId,
				productName: product.name,
				lineTotalCents: calculateLineTotal(line),
			};
		});

		return orderRepository.create(tx, {
			customerName: input.customer.name,
			customerEmail: input.customer.email,
			...calculateTotals(lines),
			items: lines,
		});
	});

	return toOrderResponse(order);
};

export const getOrder = async (id: number) => {
	const order = await orderRepository.findById(prisma, id);
	if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
	return toOrderResponse(order);
};

export const updateOrderStatus = async (id: number, newStatus: OrderStatus) => {
	const order = await prisma.$transaction(async (tx) => {
		const current = await orderRepository.lockStatusById(tx, id);
		if (!current) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');

		if (!canTransition(current, newStatus)) {
			throw new AppError(
				409,
				'INVALID_TRANSITION',
				`Cannot change an order from ${current} to ${newStatus}`,
			);
		}

		// The status was checked under the row lock, so an order is restocked at most once
		if (newStatus === 'cancelled') {
			const existing = await orderRepository.findById(tx, id);
			for (const item of existing?.items ?? []) {
				await productRepository.incrementStock(
					tx,
					item.productId,
					item.quantity,
				);
			}
		}

		await orderRepository.updateStatus(tx, id, newStatus);
		return orderRepository.findById(tx, id);
	});

	// The order was just updated inside the transaction, so it exists
	return toOrderResponse(order!);
};
