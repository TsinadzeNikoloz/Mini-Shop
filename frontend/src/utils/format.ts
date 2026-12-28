const currency = new Intl.NumberFormat('en-US', {
	style: 'currency',
	currency: 'USD',
});

export const formatCents = (cents: number): string =>
	currency.format(cents / 100);

export const formatDate = (iso: string): string =>
	new Date(iso).toLocaleString('en-US', {
		dateStyle: 'medium',
		timeStyle: 'short',
	});
