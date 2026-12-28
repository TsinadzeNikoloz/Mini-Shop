import { Link } from 'react-router-dom';
import CartItemRow from '../features/cart/CartItemRow';
import OrderSummary from '../features/cart/OrderSummary';
import { useCart } from '../features/cart/useCart';
import EmptyState from '../ui/EmptyState';

const linkButtonCls =
	'inline-flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 hover:bg-blue-700';

function Cart() {
	const { items } = useCart();

	if (items.length === 0) {
		return (
			<EmptyState
				title="Your cart is empty"
				message="Add something from the catalog to get started."
				action={
					<Link to="/" className={linkButtonCls}>
						Browse products
					</Link>
				}
			/>
		);
	}

	return (
		<>
			<h1 className="mb-8 text-3xl font-extrabold">Your cart</h1>
			<div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
				<ul className="space-y-4">
					{items.map((item) => (
						<CartItemRow key={item.productId} item={item} />
					))}
				</ul>
				<div className="space-y-4 lg:self-start">
					<OrderSummary items={items} />
					<Link to="/checkout" className={`${linkButtonCls} w-full`}>
						Proceed to checkout
					</Link>
				</div>
			</div>
		</>
	);
}

export default Cart;
