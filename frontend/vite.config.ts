import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	server: {
		port: 3000,
		// The browser talks to the Vite server; /api is forwarded to the Express backend
		proxy: {
			'/api': { target: 'http://localhost:8000', changeOrigin: true },
		},
	},
	test: { environment: 'node' },
});
