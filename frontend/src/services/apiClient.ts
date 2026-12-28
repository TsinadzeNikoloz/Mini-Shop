import axios from 'axios';

// The Vite dev server proxies /api to the backend, so requests are same-origin
const apiClient = axios.create({ baseURL: '/api' });

export class ApiError extends Error {
	status: number;
	code: string;
	details: unknown;

	constructor(message: string, status: number, code: string, details: unknown) {
		super(message);
		this.status = status;
		this.code = code;
		this.details = details;
	}
}

// Turns the backend's { error: { code, message, details } } into an ApiError
apiClient.interceptors.response.use(
	(res) => res,
	(error) => {
		const body = error.response?.data?.error;
		throw new ApiError(
			body?.message ?? 'Could not reach the server. Please try again.',
			error.response?.status ?? 0,
			body?.code ?? 'NETWORK_ERROR',
			body?.details ?? null,
		);
	},
);

export default apiClient;
