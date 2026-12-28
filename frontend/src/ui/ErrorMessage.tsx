import type { ReactNode } from 'react';

interface ErrorMessageProps {
	title?: string;
	children: ReactNode;
}

function ErrorMessage({
	title = 'Something went wrong',
	children,
}: ErrorMessageProps) {
	return (
		<div
			role="alert"
			className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700"
		>
			<p className="font-bold">{title}</p>
			<div className="mt-1">{children}</div>
		</div>
	);
}

export default ErrorMessage;
