import { execSync } from 'node:child_process';

// Runs once before all tests: applies the migrations to the TEST database
export default function setup() {
	const url = process.env.TEST_DATABASE_URL;
	if (!url) throw new Error('TEST_DATABASE_URL is not set (see .env.example)');

	// Integration tests delete all rows, so never let them point at the dev database
	if (!new URL(url).pathname.endsWith('_test')) {
		throw new Error(
			'TEST_DATABASE_URL must point to a database whose name ends with _test',
		);
	}

	execSync('npx prisma migrate deploy', {
		env: { ...process.env, DATABASE_URL: url },
		stdio: 'pipe',
	});
}
