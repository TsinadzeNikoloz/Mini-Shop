// Mirrors the backend rules (backend/src/domain/pricing.ts) so the cart can show an
// estimate. The server recalculates everything: the confirmation page shows ITS numbers.
export const SHIPPING_FLAT_CENTS = 500;
export const FREE_SHIPPING_THRESHOLD_CENTS = 5000;

export const calculateTotals = (
	lines: { priceCents: number; quantity: number }[],
) => {
	const subtotalCents = lines.reduce(
		(sum, line) => sum + line.priceCents * line.quantity,
		0,
	);
	const shippingCents =
		subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
	return {
		subtotalCents,
		shippingCents,
		totalCents: subtotalCents + shippingCents,
	};
};
