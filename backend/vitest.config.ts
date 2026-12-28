import { defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './test/support/url.ts';

export default defineConfig({
  test: {
    globals: true,
    globalSetup: ['test/support/database.ts'],
    setupFiles: ['reflect-metadata'],
    // база одна на всі файли
    fileParallelism: false,
    env: {
      FRONTEND_URL: 'http://localhost:5173',
      DATABASE_URL: testDatabaseUrl,
    },
    include: ['test/**/*.spec.ts'],
    coverage: {
      // нижче цієї межі CI не пропустить
      thresholds: { lines: 70, statements: 70, functions: 70 },
      include: ['src/**/*.ts'],
      exclude: [
        'src/main.ts',
        'src/database/data-source.ts',
        'src/database/seed/run.ts',
      ],
    },
  },
});
