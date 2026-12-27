import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module.js';
import { setupApp } from '../../src/app.setup.js';

export async function createTestApp(extra: Type[] = []) {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule, ...extra],
  }).compile();
  const app: INestApplication<App> = moduleRef.createNestApplication({
    logger: false,
  });

  setupApp(app);
  await app.init();
  await app.get(DataSource).query('TRUNCATE users CASCADE');
  return app;
}
