import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createOrder as createOrderApi } from '../../services/apiOrders';

export function useCreateOrder() {
	const queryClient = useQueryClient();

	const {
		mutate: createOrder,
		isPending: isCreating,
		error,
	} = useMutation({
		mutationFn: createOrderApi,
		// Stock changed (or turned out to be different), so the catalog must be refetched
		onSettled: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
	});

	return { createOrder, isCreating, error };
}
