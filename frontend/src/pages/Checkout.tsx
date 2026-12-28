import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OrderSummary from '../features/cart/OrderSummary';
import { useCart } from '../features/cart/useCart';
import OrderError from '../features/orders/OrderError';
import { rememberOrderId } from '../features/orders/orderHistory';
import { useCreateOrder } from '../features/orders/useCreateOrder';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import Input from '../ui/Input';

function Checkout() {
	const navigate = useNavigate();
	const { items, clearCart } = useCart();
	const { createOrder, isCreating, error } = useCreateOrder();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');

	if (items.length === 0) {
		return (
			<EmptyState
				title="Nothing to check out"
				message="Your cart is empty."
				action={
					<Link to="/" className="font-bold text-blue-600 underline">
						Browse products
					</Link>
				}
			/>
		);
	}

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		createOrder(
			{
				customer: { name: name.trim(), email: email.trim() },
				// Only ids and quantities: the server looks up the prices
				items: items.map(({ productId, quantity }) => ({
					productId,
					quantity,
				})),
			},
			{
				onSuccess: (order) => {
					rememberOrderId(order.id);
					navigate(`/orders/${order.id}`);
					clearCart();
				},
			},
		);
	};

	return (
		<>
			<h1 className="mb-8 text-3xl font-extrabold">Checkout</h1>
			<div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
				<form
					onSubmit={handleSubmit}
					className="space-y-5 rounded-3xl border border-slate-100 bg-white p-6"
				>
					<Input
						id="name"
						label="Full name"
						autoComplete="name"
						required
						maxLength={120}
						value={name}
						onChange={(e) => setName(e.target.value)}
					/>
					<Input
						id="email"
						label="Email"
						type="email"
						autoComplete="email"
						required
						maxLength={255}
						value={email}
						onChange={(e) => setEmail(e.target.value)}
					/>
					{error && <OrderError error={error} />}
					<Button
						type="submit"
						size="lg"
						className="w-full"
						isLoading={isCreating}
					>
						Place order
					</Button>
				</form>
				<div className="lg:self-start">
					<OrderSummary items={items} />
				</div>
			</div>
		</>
	);
}

export default Checkout;
