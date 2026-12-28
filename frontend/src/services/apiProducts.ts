import type { Product } from '../types';
import apiClient from './apiClient';

// ----- GET ALL PRODUCTS -----
export async function getProducts(): Promise<Product[]> {
	const { data } = await apiClient.get('/products');
	return data.data as Product[];
}
