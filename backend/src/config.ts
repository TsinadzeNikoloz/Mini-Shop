const required = (name: string): string => {
	const value = process.env[name];
	if (!value) throw new Error(`Missing required env var: ${name}`);
	return value;
};

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const config = {
	nodeEnv,
	port: Number(process.env.PORT ?? 8000),
	frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
	// Integration tests run against their own database so they never touch dev data
	databaseUrl: required(
		nodeEnv === 'test' ? 'TEST_DATABASE_URL' : 'DATABASE_URL',
	),
};
