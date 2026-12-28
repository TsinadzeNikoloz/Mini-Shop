import { Route, Routes } from 'react-router-dom';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import NotFound from './pages/NotFound';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Layout from './ui/Layout';

function App() {
	return (
		<Routes>
			<Route element={<Layout />}>
				<Route index element={<Products />} />
				<Route path="cart" element={<Cart />} />
				<Route path="checkout" element={<Checkout />} />
				<Route path="orders" element={<Orders />} />
				<Route path="orders/:id" element={<OrderConfirmation />} />
				<Route path="*" element={<NotFound />} />
			</Route>
		</Routes>
	);
}

export default App;
