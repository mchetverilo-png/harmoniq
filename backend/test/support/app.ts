import type { Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module.js';
import { setupApp } from '../../src/app.setup.js';
import { PhotoStorage } from '../../src/photos/photo-storage.js';
import { MemoryPhotoStorage } from './photos.js';

export async function createTestApp(extra: Type[] = []) {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule, ...extra],
  })
    .overrideProvider(PhotoStorage)
    .useValue(new MemoryPhotoStorage())
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    logger: false,
  });

  setupApp(app);
  await app.init();
  await app.get(DataSource).query('TRUNCATE users CASCADE');
  return app;
}
