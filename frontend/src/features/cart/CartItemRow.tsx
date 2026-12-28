import Button from '../../ui/Button';
import { formatCents } from '../../utils/format';
import type { CartItem } from '../../types';
import { useCart } from './useCart';

function CartItemRow({ item }: { item: CartItem }) {
	const { updateQuantity, removeFromCart } = useCart();

	return (
		<li className="flex flex-wrap items-center gap-4 rounded-3xl border border-slate-100 bg-white p-4">
			<div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
				{item.imageUrl && (
					<img
						src={item.imageUrl}
						alt=""
						className="h-full w-full object-cover"
					/>
				)}
			</div>
			<div className="min-w-0 flex-1">
				<p className="font-extrabold">{item.name}</p>
				<p className="text-sm text-slate-500">
					{formatCents(item.priceCents)} each
				</p>
			</div>
			<div className="flex items-center gap-2">
				<Button
					variant="outline"
					size="sm"
					aria-label={`Decrease quantity of ${item.name}`}
					onClick={() => updateQuantity(item.productId, item.quantity - 1)}
				>
					−
				</Button>
				<span className="w-8 text-center font-bold" aria-label="Quantity">
					{item.quantity}
				</span>
				<Button
					variant="outline"
					size="sm"
					aria-label={`Increase quantity of ${item.name}`}
					disabled={item.quantity >= item.stock}
					onClick={() => updateQuantity(item.productId, item.quantity + 1)}
				>
					+
				</Button>
			</div>
			<p className="w-24 text-right font-extrabold">
				{formatCents(item.priceCents * item.quantity)}
			</p>
			<Button
				variant="danger"
				size="sm"
				onClick={() => removeFromCart(item.productId)}
			>
				Remove
			</Button>
		</li>
	);
}

export default CartItemRow;
