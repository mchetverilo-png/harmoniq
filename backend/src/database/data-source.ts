import { DataSource } from 'typeorm';
import { databaseOptions } from './options.js';

// для команд міграцій; сам застосунок підключається через app.module.ts
try {
  process.loadEnvFile();
} catch {
  // .env немає, змінні вже є в середовищі
}

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');

export default new DataSource(databaseOptions(process.env.DATABASE_URL));
