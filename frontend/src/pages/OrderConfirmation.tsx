import { Link, useParams } from 'react-router-dom';
import { useOrder } from '../features/orders/useOrder';
import { useUpdateOrderStatus } from '../features/orders/useUpdateOrderStatus';
import Button from '../ui/Button';
import ErrorMessage from '../ui/ErrorMessage';
import Spinner from '../ui/Spinner';
import StatusBadge from '../ui/StatusBadge';
import { formatCents, formatDate } from '../utils/format';

function OrderConfirmation() {
	const { id } = useParams();
	const orderId = Number(id);
	const { order, isPending, error } = useOrder(orderId);
	const {
		changeStatus,
		isUpdating,
		error: statusError,
	} = useUpdateOrderStatus(orderId);

	if (error)
		return (
			<ErrorMessage title="Could not load the order">
				{error.message}
			</ErrorMessage>
		);
	if (isPending || !order) return <Spinner />;

	return (
		<div className="mx-auto max-w-2xl space-y-6">
			<div>
				<p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
					{order.status === 'cancelled'
						? 'This order was cancelled'
						: 'Thank you for your order'}
				</p>
				<div className="mt-2 flex items-center gap-3">
					<h1 className="text-3xl font-extrabold">Order #{order.id}</h1>
					<StatusBadge status={order.status} />
				</div>
				<p className="mt-2 text-sm text-slate-500">
					Placed {formatDate(order.createdAt)} by {order.customer.name} (
					{order.customer.email})
				</p>
			</div>

			<ul className="divide-y divide-slate-100 rounded-3xl border border-slate-100 bg-white">
				{order.items.map((item) => (
					<li
						key={item.productId}
						className="flex items-center justify-between gap-4 p-4"
					>
						<div>
							<p className="font-bold">{item.productName}</p>
							<p className="text-sm text-slate-500">
								{item.quantity} × {formatCents(item.unitPriceCents)}
							</p>
						</div>
						<p className="font-extrabold">{formatCents(item.lineTotalCents)}</p>
					</li>
				))}
			</ul>

			<dl className="space-y-2 rounded-3xl border border-slate-100 bg-white p-6">
				<div className="flex justify-between text-sm">
					<dt className="text-slate-500">Subtotal</dt>
					<dd>{formatCents(order.subtotalCents)}</dd>
				</div>
				<div className="flex justify-between text-sm">
					<dt className="text-slate-500">Shipping</dt>
					<dd>
						{order.shippingCents === 0
							? 'Free'
							: formatCents(order.shippingCents)}
					</dd>
				</div>
				<div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-extrabold">
					<dt>Total</dt>
					<dd>{formatCents(order.totalCents)}</dd>
				</div>
			</dl>

			{order.status === 'pending' && (
				<section className="space-y-3 rounded-3xl border border-slate-100 bg-white p-6">
					{statusError && <ErrorMessage>{statusError.message}</ErrorMessage>}
					<div className="flex flex-wrap gap-3">
						<Button isLoading={isUpdating} onClick={() => changeStatus('paid')}>
							Mark as paid
						</Button>
						<Button
							variant="danger"
							disabled={isUpdating}
							onClick={() => {
								if (
									window.confirm(
										'Cancel this order and put the items back in stock?',
									)
								) {
									changeStatus('cancelled');
								}
							}}
						>
							Cancel order
						</Button>
					</div>
				</section>
			)}

			<div className="flex gap-6">
				<Link to="/orders" className="font-bold text-blue-600 underline">
					My orders
				</Link>
				<Link to="/" className="font-bold text-blue-600 underline">
					Continue shopping
				</Link>
			</div>
		</div>
	);
}

export default OrderConfirmation;
