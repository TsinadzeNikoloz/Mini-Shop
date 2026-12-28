import type { ReactNode } from 'react';

interface EmptyStateProps {
	title: string;
	message: string;
	action?: ReactNode;
}

function EmptyState({ title, message, action }: EmptyStateProps) {
	return (
		<div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
			<h2 className="text-xl font-extrabold">{title}</h2>
			<p className="mt-2 text-slate-500">{message}</p>
			{action && <div className="mt-6">{action}</div>}
		</div>
	);
}

export default EmptyState;
