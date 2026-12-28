import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma skips its own .env loading when a config file exists, and our .env lives in the repo root
const rootEnv = '../.env';
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: {
		path: 'prisma/migrations',
		seed: 'tsx prisma/seed.ts',
	},
});
