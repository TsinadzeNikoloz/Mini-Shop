import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { CartContext } from './cartContext';
import { addItem, countItems, removeItem, setQuantity } from './cartLogic';
import { loadCart, saveCart } from './cartStorage';

// The cart lives in the browser (localStorage), not in the database
function CartProvider({ children }: { children: ReactNode }) {
	const [items, setItems] = useState(loadCart);

	useEffect(() => {
		saveCart(items);
	}, [items]);

	return (
		<CartContext.Provider
			value={{
				items,
				itemCount: countItems(items),
				addToCart: (product, quantity) =>
					setItems((current) => addItem(current, product, quantity)),
				updateQuantity: (productId, quantity) =>
					setItems((current) => setQuantity(current, productId, quantity)),
				removeFromCart: (productId) =>
					setItems((current) => removeItem(current, productId)),
				clearCart: () => setItems([]),
			}}
		>
			{children}
		</CartContext.Provider>
	);
}

export default CartProvider;
