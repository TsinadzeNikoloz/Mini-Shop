// All pricing rules live here as pure functions. Money is always integer cents.
export const SHIPPING_FLAT_CENTS = 500;
export const FREE_SHIPPING_THRESHOLD_CENTS = 5000;

export interface PricedLine {
	unitPriceCents: number;
	quantity: number;
}

export const calculateLineTotal = ({
	unitPriceCents,
	quantity,
}: PricedLine): number => unitPriceCents * quantity;

export const calculateSubtotal = (lines: PricedLine[]): number =>
	lines.reduce((sum, line) => sum + calculateLineTotal(line), 0);

export const calculateShipping = (subtotalCents: number): number =>
	subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;

export const calculateTotals = (lines: PricedLine[]) => {
	const subtotalCents = calculateSubtotal(lines);
	const shippingCents = calculateShipping(subtotalCents);
	return {
		subtotalCents,
		shippingCents,
		totalCents: subtotalCents + shippingCents,
	};
};
