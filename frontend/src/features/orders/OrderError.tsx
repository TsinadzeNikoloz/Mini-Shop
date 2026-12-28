import { Link } from 'react-router-dom';
import { ApiError } from '../../services/apiClient';
import ErrorMessage from '../../ui/ErrorMessage';

interface StockProblem {
	productId: number;
	name?: string;
	requested: number;
	available?: number;
}

function OrderError({ error }: { error: Error }) {
	if (error instanceof ApiError && error.code === 'INSUFFICIENT_STOCK') {
		const { products } = error.details as { products: StockProblem[] };
		return (
			<ErrorMessage title="Some items are not available in that quantity">
				<ul className="list-disc pl-5">
					{products.map((p) => (
						<li key={p.productId}>
							{p.name ?? `Product ${p.productId}`}: you asked for {p.requested},
							only {p.available ?? 0} available.
						</li>
					))}
				</ul>
				<Link to="/cart" className="mt-2 inline-block font-bold underline">
					Update your cart
				</Link>
			</ErrorMessage>
		);
	}

	if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') {
		return (
			<ErrorMessage>
				Please check your name and email and try again.
			</ErrorMessage>
		);
	}

	return <ErrorMessage>{error.message}</ErrorMessage>;
}

export default OrderError;
