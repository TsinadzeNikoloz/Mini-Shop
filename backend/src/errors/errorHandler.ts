import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import AppError from './appError.js';

const isMalformedJson = (err: unknown): boolean =>
	typeof err === 'object' &&
	err !== null &&
	'type' in err &&
	err.type === 'entity.parse.failed';

const send = (
	res: Parameters<ErrorRequestHandler>[2],
	statusCode: number,
	code: string,
	message: string,
	details: unknown = null,
) => res.status(statusCode).json({ error: { code, message, details } });

// Every error leaves the API in the same shape: { error: { code, message, details } }
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	if (err instanceof AppError) {
		return send(res, err.statusCode, err.code, err.message, err.details);
	}

	if (err instanceof ZodError) {
		const details = err.issues.map(({ path, message }) => ({
			path: path.join('.'),
			message,
		}));
		return send(res, 400, 'VALIDATION_ERROR', 'Invalid request', details);
	}

	if (isMalformedJson(err)) {
		return send(res, 400, 'INVALID_JSON', 'Request body is not valid JSON');
	}

	console.error(err);
	return send(res, 500, 'INTERNAL_ERROR', 'Something went wrong');
};
