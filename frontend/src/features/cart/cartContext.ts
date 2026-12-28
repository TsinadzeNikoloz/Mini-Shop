import { createContext } from 'react';
import type { CartItem, Product } from '../../types';

export interface CartContextValue {
	items: CartItem[];
	itemCount: number;
	addToCart: (product: Product, quantity?: number) => void;
	updateQuantity: (productId: number, quantity: number) => void;
	removeFromCart: (productId: number) => void;
	clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
