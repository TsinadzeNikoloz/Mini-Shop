import { useCart } from '../cart/useCart';
import Button from '../../ui/Button';
import { formatCents } from '../../utils/format';
import type { Product } from '../../types';

const LOW_STOCK_LIMIT = 5;

function StockLabel({ stock }: { stock: number }) {
	if (stock === 0) {
		return (
			<span className="text-xs font-bold text-rose-600">Out of stock</span>
		);
	}
	if (stock <= LOW_STOCK_LIMIT) {
		return (
			<span className="text-xs font-bold text-amber-600">
				Only {stock} left
			</span>
		);
	}
	return <span className="text-xs font-bold text-emerald-600">In stock</span>;
}

function ProductCard({ product }: { product: Product }) {
	const { items, addToCart } = useCart();
	const inCart =
		items.find((item) => item.productId === product.id)?.quantity ?? 0;
	const isOutOfStock = product.stock === 0;
	const isMaxInCart = !isOutOfStock && inCart >= product.stock;

	return (
		<article className="flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
			<div className="aspect-[3/2] bg-slate-100">
				{product.imageUrl && (
					<img
						src={product.imageUrl}
						alt={product.name}
						loading="lazy"
						className="h-full w-full object-cover"
					/>
				)}
			</div>
			<div className="flex flex-1 flex-col p-5">
				<div className="flex items-start justify-between gap-3">
					<h2 className="font-extrabold">{product.name}</h2>
					<p className="font-extrabold text-blue-600">
						{formatCents(product.priceCents)}
					</p>
				</div>
				<p className="mt-2 flex-1 text-sm text-slate-500">
					{product.description}
				</p>
				<div className="mt-4 flex items-center justify-between gap-3">
					<StockLabel stock={product.stock} />
					<Button
						size="sm"
						disabled={isOutOfStock || isMaxInCart}
						onClick={() => addToCart(product)}
					>
						{isMaxInCart ? 'Max in cart' : 'Add to cart'}
					</Button>
				</div>
			</div>
		</article>
	);
}

export default ProductCard;
