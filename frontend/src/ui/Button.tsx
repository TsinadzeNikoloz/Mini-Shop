import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'outline' | 'danger';
	size?: 'sm' | 'md' | 'lg';
	isLoading?: boolean;
}

const baseStyles =
	'inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-[background-color,color,transform] active:scale-95 disabled:pointer-events-none disabled:opacity-50';

const variants = {
	primary: 'bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700',
	outline: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
	danger: 'border border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100',
};

const sizes = {
	sm: 'px-4 py-2 text-xs',
	md: 'px-6 py-3 text-sm',
	lg: 'px-8 py-4 text-base',
};

function Button({
	variant = 'primary',
	size = 'md',
	isLoading,
	className = '',
	children,
	disabled,
	...props
}: ButtonProps) {
	return (
		<button
			className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
			disabled={isLoading || disabled}
			aria-busy={isLoading}
			{...props}
		>
			{isLoading ? 'Please wait…' : children}
		</button>
	);
}

export default Button;
