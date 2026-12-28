import { z } from 'zod';

// Unknown keys (for example a client-sent price) are stripped by zod, never read.
export const createOrderSchema = z.object({
	customer: z.object({
		name: z.string().trim().min(1).max(120),
		email: z.string().trim().email().max(255),
	}),
	items: z
		.array(
			z.object({
				productId: z.number().int().positive(),
				quantity: z.number().int().min(1),
			}),
		)
		.min(1)
		.max(50),
});

export const updateOrderStatusSchema = z.object({
	status: z.enum(['paid', 'cancelled']),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
