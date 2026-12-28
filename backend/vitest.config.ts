import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Test database URL lives in the repo-root .env (workers inherit it)
const rootEnv = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

export default defineConfig({
	test: {
		environment: 'node',
		globalSetup: ['tests/globalSetup.ts'],
		// All integration tests share one database, so test files must not run in parallel
		fileParallelism: false,
		testTimeout: 30_000,
	},
});
