import type { OrderStatus } from '../types';

const styles: Record<OrderStatus, string> = {
	pending: 'bg-amber-50 text-amber-700',
	paid: 'bg-emerald-50 text-emerald-700',
	cancelled: 'bg-slate-100 text-slate-500',
};

function StatusBadge({ status }: { status: OrderStatus }) {
	return (
		<span
			className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${styles[status]}`}
		>
			{status}
		</span>
	);
}

export default StatusBadge;
