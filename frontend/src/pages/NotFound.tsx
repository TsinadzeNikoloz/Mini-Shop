import { Link } from 'react-router-dom';
import EmptyState from '../ui/EmptyState';

function NotFound() {
	return (
		<EmptyState
			title="Page not found"
			message="The page you are looking for does not exist."
			action={
				<Link to="/" className="font-bold text-blue-600 underline">
					Back to products
				</Link>
			}
		/>
	);
}

export default NotFound;
