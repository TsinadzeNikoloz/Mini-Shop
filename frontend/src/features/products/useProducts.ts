import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../../services/apiProducts';

export function useProducts() {
	const {
		data: products,
		isPending,
		error,
		refetch,
	} = useQuery({ queryKey: ['products'], queryFn: getProducts });

	return { products, isPending, error, refetch };
}
