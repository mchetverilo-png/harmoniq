import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PhotoStorage } from '../src/photos/photo-storage.js';
import { UsersService } from '../src/users/users.service.js';
import { createTestApp } from './support/app.js';
import { samplePhotos } from './support/photos.js';
import type { MemoryPhotoStorage } from './support/photos.js';
import { registerUser } from './support/users.js';

describe('Зміна імені й фото', () => {
  let app: NestExpressApplication;
  let storage: MemoryPhotoStorage;
  let cookie: string;

  const patch = () =>
    request(app.getHttpServer()).patch('/api/users/me').set('Cookie', cookie);
  const me = () =>
    request(app.getHttpServer()).get('/api/users/me').set('Cookie', cookie);

  beforeAll(async () => {
    app = await createTestApp();
    storage = app.get(PhotoStorage);
    ({ cookie } = await registerUser(app, 'Anna'));
  });

  afterEach(() => vi.restoreAllMocks());
  afterAll(() => app?.close());

  it('без входу 401', async () => {
    await request(app.getHttpServer()).patch('/api/users/me').expect(401);
  });

  it('змінює лише ім’я', async () => {
    const { body } = await patch().field('name', '  Ann ').expect(200);

    expect(body).toMatchObject({ name: 'Ann', email: 'anna@example.com' });
    expect(body).not.toHaveProperty('passwordHash');
    await me().expect(200, body);
  });

  it('змінює фото, а старе прибирає', async () => {
    const first = await patch().attach('avatar', samplePhotos.png, 'a.png');
    const second = await patch()
      .attach('avatar', samplePhotos.jpg, 'a.jpg')
      .expect(200);

    expect(second.body.name).toBe('Ann');
    expect(second.body.avatarUrl).not.toBe(first.body.avatarUrl);
    expect([...storage.photos.keys()]).toEqual([second.body.avatarUrl]);
    await me().expect(200, second.body);
  });

  it('якщо запис не вдався, нове фото не лишається у сховищі', async () => {
    const before = [...storage.photos.keys()];
    const users = app.get(UsersService)['users'];
    vi.spyOn(users, 'save').mockRejectedValue(new Error('База недоступна'));

    await patch().attach('avatar', samplePhotos.jpg, 'a.jpg').expect(500);

    expect([...storage.photos.keys()]).toEqual(before);
  });

  it.each([
    ['name', { name: 'A' }],
    ['name', { name: 'a'.repeat(33) }],
    ['email', { email: 'new@example.com' }],
  ])('не приймає неправильне поле %s', async (field, data) => {
    const { body } = await patch().send(data).expect(400);
    expect(body.errors).toHaveProperty(field);
  });

  it('не приймає файл, який не є фото', async () => {
    const { body } = await patch()
      .attach('avatar', Buffer.from('text'), 'a.png')
      .expect(400);
    expect(body.errors).toHaveProperty('avatar');
  });
});
