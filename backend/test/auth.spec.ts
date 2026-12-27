import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { Session } from '../src/auth/session.entity.js';
import { User } from '../src/users/user.entity.js';
import { createTestApp } from './support/app.js';

const anna = {
  name: 'Anna',
  email: 'anna@example.com',
  password: 'correct horse',
};

describe('Реєстрація і логін', () => {
  let app: INestApplication<App>;
  let db: DataSource;

  const post = (path: string, body: object) =>
    request(app.getHttpServer()).post(`/api/auth/${path}`).send(body);

  beforeAll(async () => {
    app = await createTestApp();
    db = app.get(DataSource);
  });

  beforeEach(() => db.query('TRUNCATE users CASCADE'));

  afterAll(() => app?.close());

  it('реєстрація створює акаунт і одразу дає сесію в httpOnly cookie', async () => {
    const { body, headers } = await post('register', {
      ...anna,
      name: '  Anna ',
      email: ' Anna@Example.com ',
    }).expect(201);

    expect(body).toEqual({
      id: expect.any(String),
      name: 'Anna',
      email: 'anna@example.com',
      avatarUrl: null,
    });
    expect(headers['set-cookie'][0]).toMatch(
      /^session=[\w-]{43};.*HttpOnly.*SameSite=Lax/,
    );
  });

  it('у базі немає ні самого пароля, ні самого токена', async () => {
    const { headers } = await post('register', anna);
    const token = headers['set-cookie'][0].match(/session=([\w-]+)/)?.[1];

    const user = await db.getRepository(User).findOneByOrFail({});
    const session = await db.getRepository(Session).findOneByOrFail({});
    expect(user.passwordHash).toMatch(/^\$2[aby]\$10\$/);
    expect(session.tokenHash).not.toContain(token);
  });

  it('зайнятий email - 409, навіть якщо дві реєстрації прийшли одночасно', async () => {
    const results = await Promise.all([
      post('register', anna),
      post('register', { ...anna, email: 'ANNA@example.com' }),
    ]);

    expect(new Set(results.map(({ status }) => status))).toEqual(
      new Set([201, 409]),
    );
    const { body } = results.find(({ status }) => status === 409)!;
    expect(body.errors).toHaveProperty('email');
  });

  it.each([
    ['name', 'A'],
    ['name', 'A'.repeat(33)],
    ['email', 'not-an-email'],
    ['email', `${'a'.repeat(60)}@example.com`],
    ['password', '1234567'],
    ['password', '1'.repeat(65)],
    ['password', 12345678],
  ])('неправильне поле %s: %s - 400', async (field, value) => {
    const { body } = await post('register', { ...anna, [field]: value }).expect(
      400,
    );
    expect(Object.keys(body.errors)).toEqual([field]);
  });

  it('логін з правильним паролем', async () => {
    await post('register', anna);
    const { body, headers } = await post('login', {
      email: 'ANNA@example.com',
      password: anna.password,
    }).expect(200);

    expect(body.name).toBe('Anna');
    expect(headers['set-cookie'][0]).toContain('HttpOnly');
  });

  it('неправильний пароль і невідомий email дають однакову 401', async () => {
    await post('register', anna);
    const wrong = await post('login', {
      email: anna.email,
      password: 'wrong password',
    }).expect(401);
    const unknown = await post('login', {
      email: 'nobody@example.com',
      password: 'wrong password',
    }).expect(401);

    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.headers).not.toHaveProperty('set-cookie');
  });

  it('довгий пароль кирилицею перевіряється повністю', async () => {
    const password = 'ж'.repeat(63);
    await post('register', { ...anna, password: `${password}а` }).expect(201);
    await post('login', {
      ...anna,
      name: undefined,
      password: `${password}б`,
    }).expect(401);
    await post('login', {
      ...anna,
      name: undefined,
      password: `${password}а`,
    }).expect(200);
  });
});
