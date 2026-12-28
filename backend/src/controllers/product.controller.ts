import catchAsync from '../utils/catchAsync.js';
import { idParamSchema } from '../schemas/common.schema.js';
import * as productService from '../services/product.service.js';

// @desc        Get all products
// @route       GET /api/products
export const getProducts = catchAsync(async (_req, res) => {
	const data = await productService.getProducts();
	res.status(200).json({ data });
});

// @desc        Get one product
// @route       GET /api/products/:id
export const getProduct = catchAsync(async (req, res) => {
	const { id } = idParamSchema.parse(req.params);
	const data = await productService.getProduct(id);
	res.status(200).json({ data });
});
