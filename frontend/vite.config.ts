import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, import.meta.dirname);
  // для браузера сайт і API на одній адресі, тому cookie не блокуються
  const proxy = { '/api': VITE_API_URL || 'http://localhost:3000' };

  return {
    plugins: [react()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
    test: {
      globals: true,
      testTimeout: 20_000,
      environment: 'jsdom',
      setupFiles: ['test/support/setup.ts'],
      include: ['test/**/*.spec.tsx'],
      coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/main.tsx'] },
    },
  };
});
