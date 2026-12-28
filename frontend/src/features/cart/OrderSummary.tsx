import {
	FREE_SHIPPING_THRESHOLD_CENTS,
	calculateTotals,
} from '../../utils/pricing';
import { formatCents } from '../../utils/format';
import type { CartItem } from '../../types';

function Row({
	label,
	value,
	bold,
}: {
	label: string;
	value: string;
	bold?: boolean;
}) {
	return (
		<div
			className={`flex justify-between ${bold ? 'text-lg font-extrabold' : 'text-sm'}`}
		>
			<dt className={bold ? '' : 'text-slate-500'}>{label}</dt>
			<dd>{value}</dd>
		</div>
	);
}

// Estimate from the cart. The server calculates the real totals when the order is placed.
function OrderSummary({ items }: { items: CartItem[] }) {
	const { subtotalCents, shippingCents, totalCents } = calculateTotals(items);
	const remainingForFree = FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents;

	return (
		<section className="rounded-3xl border border-slate-100 bg-white p-6">
			<h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
				Order summary
			</h2>
			<dl className="mt-4 space-y-3">
				<Row label="Subtotal" value={formatCents(subtotalCents)} />
				<Row
					label="Shipping"
					value={shippingCents === 0 ? 'Free' : formatCents(shippingCents)}
				/>
				<div className="border-t border-slate-100 pt-3">
					<Row label="Total" value={formatCents(totalCents)} bold />
				</div>
			</dl>
			{remainingForFree > 0 && (
				<p className="mt-4 text-xs text-slate-500">
					Add {formatCents(remainingForFree)} more for free shipping.
				</p>
			)}
		</section>
	);
}

export default OrderSummary;
