import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateOrderStatus } from '../../services/apiOrders';

export function useUpdateOrderStatus(orderId: number) {
	const queryClient = useQueryClient();

	const {
		mutate: changeStatus,
		isPending: isUpdating,
		error,
	} = useMutation({
		mutationFn: (status: 'paid' | 'cancelled') =>
			updateOrderStatus(orderId, status),
		onSuccess: (order) => {
			queryClient.setQueryData(['order', orderId], order);
			// Cancelling puts the items back in stock
			queryClient.invalidateQueries({ queryKey: ['products'] });
		},
	});

	return { changeStatus, isUpdating, error };
}
