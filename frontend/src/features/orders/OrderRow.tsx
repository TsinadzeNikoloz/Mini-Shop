import { Link } from 'react-router-dom';
import StatusBadge from '../../ui/StatusBadge';
import { formatCents, formatDate } from '../../utils/format';
import { useOrder } from './useOrder';

const rowCls = 'rounded-3xl border border-slate-100 bg-white p-5';

function OrderRow({ id }: { id: number }) {
	const { order, isPending, error } = useOrder(id);

	if (error) {
		return (
			<li className={`${rowCls} text-sm text-slate-500`}>
				Order #{id} could not be loaded: {error.message}
			</li>
		);
	}

	if (isPending || !order) {
		return (
			<li className={`${rowCls} text-sm text-slate-400`}>
				Loading order #{id}…
			</li>
		);
	}

	const unitCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

	return (
		<li>
			<Link
				to={`/orders/${order.id}`}
				className={`${rowCls} flex flex-wrap items-center justify-between gap-4 hover:border-blue-200`}
			>
				<div>
					<div className="flex items-center gap-3">
						<p className="font-extrabold">Order #{order.id}</p>
						<StatusBadge status={order.status} />
					</div>
					<p className="mt-1 text-sm text-slate-500">
						{formatDate(order.createdAt)} · {unitCount}{' '}
						{unitCount === 1 ? 'item' : 'items'}
					</p>
				</div>
				<p className="font-extrabold">{formatCents(order.totalCents)}</p>
			</Link>
		</li>
	);
}

export default OrderRow;
