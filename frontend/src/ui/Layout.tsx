import { Link, Outlet } from 'react-router-dom';
import { FiPackage, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../features/cart/useCart';

const navLinkCls =
	'flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50';

function Layout() {
	const { itemCount } = useCart();

	return (
		<div className="min-h-screen">
			<header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
				<nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
					<Link to="/" className="text-xl font-extrabold text-blue-600">
						Mini Shop
					</Link>
					<div className="flex items-center gap-1">
						<Link to="/orders" className={navLinkCls}>
							<FiPackage className="h-5 w-5" aria-hidden="true" />
							Orders
						</Link>
						<Link to="/cart" className={navLinkCls}>
							<FiShoppingCart className="h-5 w-5" aria-hidden="true" />
							Cart
							{itemCount > 0 && (
								<span
									className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white"
									aria-label={`${itemCount} items in cart`}
								>
									{itemCount}
								</span>
							)}
						</Link>
					</div>
				</nav>
			</header>
			<main className="mx-auto max-w-6xl px-6 py-10">
				<Outlet />
			</main>
		</div>
	);
}

export default Layout;
