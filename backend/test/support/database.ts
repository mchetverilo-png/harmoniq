import 'reflect-metadata';
import pg from 'pg';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../../src/database/options.js';
import { testDatabaseUrl } from './url.js';

export default async function prepareDatabase() {
  const url = new URL(testDatabaseUrl);
  const name = url.pathname.slice(1);
  if (!name.endsWith('_test')) {
    throw new Error('The test database name must end with _test');
  }

  url.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${name}"`);
  await admin.end();

  const db = await new DataSource(
    databaseOptions(testDatabaseUrl),
  ).initialize();
  await db.runMigrations();
  await db.destroy();
}
