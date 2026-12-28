import type { Product } from '@prisma/client';
import prisma from '../db/prisma.js';
import AppError from '../errors/appError.js';
import * as productRepository from '../repositories/product.repository.js';

const toProductResponse = (product: Product) => ({
	id: product.id,
	name: product.name,
	description: product.description,
	priceCents: product.priceCents,
	stock: product.stock,
	imageUrl: product.imageUrl,
});

export const getProducts = async () => {
	const products = await productRepository.findAll(prisma);
	return products.map(toProductResponse);
};

export const getProduct = async (id: number) => {
	const product = await productRepository.findById(prisma, id);
	if (!product)
		throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
	return toProductResponse(product);
};
