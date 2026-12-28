import { useProducts } from '../features/products/useProducts';
import ProductCard from '../features/products/ProductCard';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';
import Spinner from '../ui/Spinner';

function Products() {
	const { products, isPending, error, refetch } = useProducts();

	if (error) {
		return (
			<div className="space-y-4">
				<ErrorMessage title="Could not load products">
					{error.message}
				</ErrorMessage>
				<Button variant="outline" onClick={() => refetch()}>
					Try again
				</Button>
			</div>
		);
	}

	if (isPending || !products) return <Spinner />;

	if (products.length === 0) {
		return (
			<EmptyState
				title="No products yet"
				message="Run npm run db:seed to load the sample catalog."
			/>
		);
	}

	return (
		<>
			<h1 className="mb-8 text-3xl font-extrabold">Products</h1>
			<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{products.map((product) => (
					<ProductCard key={product.id} product={product} />
				))}
			</div>
		</>
	);
}

export default Products;
