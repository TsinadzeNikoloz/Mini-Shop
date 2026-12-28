import { useState } from 'react';
import { Link } from 'react-router-dom';
import OrderRow from '../features/orders/OrderRow';
import { loadOrderIds } from '../features/orders/orderHistory';
import EmptyState from '../ui/EmptyState';

function Orders() {
	const [orderIds] = useState(loadOrderIds);

	if (orderIds.length === 0) {
		return (
			<EmptyState
				title="No orders yet"
				message="Orders you place in this browser will show up here."
				action={
					<Link to="/" className="font-bold text-blue-600 underline">
						Browse products
					</Link>
				}
			/>
		);
	}

	return (
		<div className="mx-auto max-w-2xl">
			<h1 className="mb-2 text-3xl font-extrabold">My orders</h1>
			<p className="mb-8 text-sm text-slate-500">
				There are no accounts, so this lists the orders placed from this
				browser.
			</p>
			<ul className="space-y-4">
				{orderIds.map((id) => (
					<OrderRow key={id} id={id} />
				))}
			</ul>
		</div>
	);
}

export default Orders;
