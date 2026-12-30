import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';

// Збирає застосунок з усіма налаштуваннями, але не прив'язує порт.
// Локальний main.ts викликає listen, serverless-вхід на Vercel - лише init.
export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupApp(app);
  return app;
}
