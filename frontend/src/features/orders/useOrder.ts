import { useQuery } from '@tanstack/react-query';
import { getOrder } from '../../services/apiOrders';

export function useOrder(id: number) {
	const {
		data: order,
		isPending,
		error,
	} = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id) });

	return { order, isPending, error };
}
