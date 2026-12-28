import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config.js';
import AppError from './errors/appError.js';
import { errorHandler } from './errors/errorHandler.js';
import orderRouter from './routes/order.routes.js';
import productRouter from './routes/product.routes.js';

// The app is built here and started in server.ts, so tests can use it without a port
export const createApp = () => {
	const app = express();

	app.use(helmet());
	app.use(cors({ origin: config.frontendUrl }));
	if (config.nodeEnv === 'development') app.use(morgan('dev'));
	app.use(express.json({ limit: '10kb' }));

	app.use('/api/products', productRouter);
	app.use('/api/orders', orderRouter);

	app.all('*', (req, _res, next) => {
		next(
			new AppError(404, 'NOT_FOUND', `Cannot ${req.method} ${req.originalUrl}`),
		);
	});
	app.use(errorHandler);

	return app;
};
