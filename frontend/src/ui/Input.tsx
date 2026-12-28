import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	label: string;
}

const labelCls =
	'mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500';
const inputCls =
	'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

function Input({ label, id, ...props }: InputProps) {
	return (
		<div>
			<label htmlFor={id} className={labelCls}>
				{label}
			</label>
			<input id={id} className={inputCls} {...props} />
		</div>
	);
}

export default Input;
