class AppError extends Error {
	constructor(
		public statusCode: number,
		public code: string,
		message: string,
		public details: unknown = null,
	) {
		super(message);
		Error.captureStackTrace(this, this.constructor);
	}
}

export default AppError;
