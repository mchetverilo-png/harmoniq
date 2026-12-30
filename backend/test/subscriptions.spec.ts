import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from './support/app.js';
import { createArticle } from './support/articles.js';
import { registerUser } from './support/users.js';

describe('Підписки', () => {
  let app: NestExpressApplication;
  let db: DataSource;
  let anna: { id: string; cookie: string };
  let oleh: { id: string; cookie: string };
  let ira: { id: string; cookie: string };

  const call = (
    method: 'get' | 'post' | 'delete',
    path = '',
    cookie = anna.cookie,
  ) =>
    request(app.getHttpServer())
      [method](`/api/users/me/subscriptions${path}`)
      .set('Cookie', cookie);

  beforeAll(async () => {
    app = await createTestApp();
    db = app.get(DataSource);
    anna = await registerUser(app, 'Anna');
    oleh = await registerUser(app, 'Oleh');
    ira = await registerUser(app, 'Ira');
    await createArticle(db, oleh.id);
  });

  beforeEach(() => db.query('TRUNCATE subscriptions'));
  afterAll(() => app?.close());

  it('без входу всюди 401', async () => {
    await call('get', '', '').expect(401);
    await call('get', '/ids', '').expect(401);
    await call('post', `/${oleh.id}`, '').expect(401);
    await call('delete', `/${oleh.id}`, '').expect(401);
  });

  it('список іде від останньої підписки, частинами', async () => {
    await call('post', `/${oleh.id}`).expect(204);
    await call('post', `/${ira.id}`).expect(204);

    const first = await call('get', '?limit=1').expect(200);
    const second = await call('get', '?limit=1&page=2').expect(200);

    expect(first.body).toMatchObject({ total: 2, page: 1, limit: 1 });
    expect(first.body.items).toEqual([
      { id: ira.id, name: 'Ira', avatarUrl: null, articlesCount: 0 },
    ]);
    expect(second.body.items).toMatchObject([
      { id: oleh.id, articlesCount: 1 },
    ]);
  });

  it('повторна підписка не дублюється, відписка прибирає її', async () => {
    await call('post', `/${oleh.id}`).expect(204);
    await call('post', `/${oleh.id}`).expect(204);
    await call('get', '/ids').expect(200, [oleh.id]);

    await call('delete', `/${oleh.id}`).expect(204);
    await call('delete', `/${oleh.id}`).expect(204);
    await call('get', '/ids').expect(200, []);
  });

  it('чужих підписок не видно', async () => {
    await call('post', `/${oleh.id}`).expect(204);
    await call('get', '/ids', oleh.cookie).expect(200, []);
  });

  it('на себе підписатись не можна', async () => {
    await call('post', `/${anna.id}`).expect(400);

    // навіть повз сервер
    await expect(
      db.query('INSERT INTO subscriptions VALUES ($1, $1)', [anna.id]),
    ).rejects.toThrow('violates check constraint');
  });

  it('на невідомого підписатись не можна', async () => {
    await call('post', `/${randomUUID()}`).expect(404);
    await call('post', '/abc').expect(404);
  });
});
