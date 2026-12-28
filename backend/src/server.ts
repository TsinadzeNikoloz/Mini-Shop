import { createApp } from './app.js';
import { config } from './config.js';
import prisma from './db/prisma.js';

const server = createApp().listen(config.port, () => {
	console.log(`API listening on http://localhost:${config.port}`);
});

const shutdown = () => {
	server.close(async () => {
		await prisma.$disconnect();
		process.exit(0);
	});
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
