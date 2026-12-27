import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from './support/app.js';
import { createArticle } from './support/articles.js';
import { registerUser } from './support/users.js';

describe('Закладки', () => {
  let app: NestExpressApplication;
  let anna: { id: string; cookie: string };
  let oleh: { id: string; cookie: string };
  let first: string;
  let second: string;

  const call = (
    method: 'get' | 'post' | 'delete',
    path = '',
    cookie = anna.cookie,
  ) =>
    request(app.getHttpServer())
      [method](`/api/users/me/saved${path}`)
      .set('Cookie', cookie);

  beforeAll(async () => {
    app = await createTestApp();
    const db = app.get(DataSource);
    anna = await registerUser(app, 'Anna');
    oleh = await registerUser(app, 'Oleh');
    first = (await createArticle(db, oleh.id, { title: 'First' })).id;
    second = (await createArticle(db, oleh.id, { title: 'Second' })).id;
  });

  beforeEach(() => app.get(DataSource).query('TRUNCATE saved_articles'));

  afterAll(() => app?.close());

  it('без входу всюди 401', async () => {
    await call('get', '', '').expect(401);
    await call('get', '/ids', '').expect(401);
    await call('post', `/${first}`, '').expect(401);
    await call('delete', `/${first}`, '').expect(401);
  });

  it('збережені статті йдуть від останньої, частинами', async () => {
    await call('post', `/${first}`).expect(204);
    await call('post', `/${second}`).expect(204);

    const { body } = await call('get', '?limit=1').expect(200);
    expect(body).toMatchObject({ total: 2, page: 1, limit: 1 });
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({
      title: 'Second',
      author: { name: 'Oleh' },
    });

    const next = await call('get', '?limit=1&page=2').expect(200);
    expect(next.body.items[0].title).toBe('First');
  });

  it('повторне збереження не створює дубль і не ламає запит', async () => {
    await Promise.all([
      call('post', `/${first}`).expect(204),
      call('post', `/${first}`).expect(204),
    ]);
    const { body } = await call('get', '/ids').expect(200);
    expect(body).toEqual([first]);
  });

  it('видалення прибирає лише свою закладку, повторне теж 204', async () => {
    await call('post', `/${first}`).expect(204);
    await call('post', `/${first}`, oleh.cookie).expect(204);

    await call('delete', `/${first}`).expect(204);
    await call('delete', `/${first}`).expect(204);

    expect((await call('get', '/ids')).body).toEqual([]);
    expect((await call('get', '/ids', oleh.cookie)).body).toEqual([first]);
  });

  it('неіснуючу статтю зберегти не можна - 404', async () => {
    await call('post', `/${randomUUID()}`).expect(404);
    await call('post', '/abc').expect(404);
  });
});
