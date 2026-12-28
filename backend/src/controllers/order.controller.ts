import catchAsync from '../utils/catchAsync.js';
import { idParamSchema } from '../schemas/common.schema.js';
import {
	createOrderSchema,
	updateOrderStatusSchema,
} from '../schemas/order.schema.js';
import * as orderService from '../services/order.service.js';

// @desc        Create an order (client sends only product ids and quantities)
// @route       POST /api/orders
export const createOrder = catchAsync(async (req, res) => {
	const input = createOrderSchema.parse(req.body);
	const data = await orderService.createOrder(input);
	res.status(201).json({ data });
});

// @desc        Get one order with its items
// @route       GET /api/orders/:id
export const getOrder = catchAsync(async (req, res) => {
	const { id } = idParamSchema.parse(req.params);
	const data = await orderService.getOrder(id);
	res.status(200).json({ data });
});

// @desc        Change an order's status (pending -> paid | cancelled)
// @route       PATCH /api/orders/:id/status
export const updateOrderStatus = catchAsync(async (req, res) => {
	const { id } = idParamSchema.parse(req.params);
	const { status } = updateOrderStatusSchema.parse(req.body);
	const data = await orderService.updateOrderStatus(id, status);
	res.status(200).json({ data });
});
