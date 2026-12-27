import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { createTestApp } from './support/app.js';
import { registerUser } from './support/users.js';

describe('Сесія', () => {
  let app: INestApplication<App>;
  let cookie: string;

  const me = (value = cookie) =>
    request(app.getHttpServer()).get('/api/users/me').set('Cookie', value);

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    await app.get(DataSource).query('TRUNCATE users CASCADE');
    ({ cookie } = await registerUser(app, 'Anna'));
  });

  afterAll(() => app?.close());

  it('поточний користувач бачить свої дані, але не хеш пароля', async () => {
    const { body } = await me().expect(200);
    expect(body).toMatchObject({ name: 'Anna', email: 'anna@example.com' });
    expect(body).not.toHaveProperty('passwordHash');
  });

  it.each(['', 'session=', 'session=wrong', 'session=j:{"a":1}'])(
    'cookie "%s" - 401',
    async (value) => {
      await me(value).expect(401, {
        statusCode: 401,
        message: 'Please log in',
      });
    },
  );

  it('прострочена сесія - 401', async () => {
    await app
      .get(DataSource)
      .query(`UPDATE sessions SET expires_at = now() - interval '1 second'`);
    await me().expect(401);
  });

  it('після виходу старий токен не працює, а cookie стирається', async () => {
    const { headers } = await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', cookie)
      .expect(204);

    expect(headers['set-cookie'][0]).toMatch(/^session=;.*1970/);
    await me().expect(401);
  });

  it('вихід на одному пристрої не чіпає інший', async () => {
    const { headers } = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'anna@example.com', password: 'correct horse' });
    const second = headers['set-cookie'][0].split(';')[0];

    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', cookie)
      .expect(204);
    await me(second).expect(200);
  });

  it('вихід без сесії теж дає 204', async () => {
    await request(app.getHttpServer()).post('/api/auth/logout').expect(204);
  });
});
