import type { Express, Request, Response } from 'express';
import { createApp } from './app.factory.js';

// На Vercel застосунок живе як функція: піднімаємо Nest один раз і кешуємо
// express-інстанс між викликами, порт не слухаємо.
let server: Express | undefined;

async function getServer(): Promise<Express> {
  if (!server) {
    const app = await createApp();
    await app.init();
    server = app.getHttpAdapter().getInstance();
  }
  return server;
}

export default async function handler(req: Request, res: Response) {
  const app = await getServer();
  app(req, res);
}
