import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { BlobPhotoStorage } from '../src/photos/blob-photo-storage.js';
import { DiskPhotoStorage } from '../src/photos/disk-photo-storage.js';
import { PhotoStorage } from '../src/photos/photo-storage.js';
import { readPhoto } from '../src/photos/photo.js';
import { createTestApp } from './support/app.js';
import { samplePhotos } from './support/photos.js';
import type { MemoryPhotoStorage } from './support/photos.js';

const blob = vi.hoisted(() => ({ put: vi.fn(), del: vi.fn() }));
vi.mock('@vercel/blob', () => blob);

describe('Аватар при реєстрації', () => {
  let app: NestExpressApplication;
  let storage: MemoryPhotoStorage;

  const register = () =>
    request(app.getHttpServer())
      .post('/api/auth/register')
      .field('name', 'Anna')
      .field('email', 'anna@example.com')
      .field('password', 'correct horse');

  beforeAll(async () => {
    app = await createTestApp();
    storage = app.get(PhotoStorage);
  });

  beforeEach(async () => {
    storage.photos.clear();
    await app.get(DataSource).query('TRUNCATE users CASCADE');
  });

  afterAll(() => app?.close());

  it.each(['jpg', 'png', 'webp'] as const)(
    'приймає %s, навіть з чужим розширенням',
    async (type) => {
      const { body } = await register()
        .attach('avatar', samplePhotos[type], 'photo.txt')
        .expect(201);
      expect(body.avatarUrl).toMatch(new RegExp(`/avatars/.*\\.${type}$`));
      expect(storage.photos.has(body.avatarUrl)).toBe(true);
    },
  );

  it('без аватара теж можна', async () => {
    const { body } = await register().expect(201);
    expect(body.avatarUrl).toBeNull();
  });

  it('не картинка з розширенням .jpg - 400', async () => {
    const { body } = await register()
      .attach('avatar', Buffer.from('<svg onload="alert(1)">'), 'photo.jpg')
      .expect(400);
    expect(body.errors).toEqual({ avatar: 'Use a JPEG, PNG or WebP photo' });
  });

  it('рівно 1 МБ проходить, на байт більше - 400', async () => {
    const limit = 1024 * 1024;
    const photo = Buffer.alloc(limit + 1);
    samplePhotos.jpg.copy(photo);

    const { body } = await register()
      .attach('avatar', photo, 'photo.jpg')
      .expect(400);
    expect(body.errors).toEqual({ avatar: 'The photo must be at most 1 MB' });

    await register()
      .attach('avatar', photo.subarray(0, limit), 'photo.jpg')
      .expect(201);
  });

  it('якщо акаунт не створився, фото не лишається у сховищі', async () => {
    await register().expect(201);
    await register()
      .attach('avatar', samplePhotos.jpg, 'photo.jpg')
      .expect(409);
    expect(storage.photos.size).toBe(0);
  });
});

describe('Сховища', () => {
  const photo = readPhoto(samplePhotos.png)!;

  beforeEach(() => vi.clearAllMocks());

  it('Vercel Blob: зберігає під новою назвою і видаляє лише свої файли', async () => {
    const url = 'https://store.public.blob.vercel-storage.com/articles/1.png';
    blob.put.mockResolvedValue({ url });
    const storage = new BlobPhotoStorage('token');

    expect(await storage.save(photo, 'articles')).toBe(url);
    expect(blob.put).toHaveBeenCalledWith(
      expect.stringMatching(/^articles\/[\w-]{36}\.png$/),
      photo.data,
      { access: 'public', contentType: 'image/png', token: 'token' },
    );

    await storage.remove('https://picsum.photos/1');
    expect(blob.del).not.toHaveBeenCalled();
    await storage.remove(url);
    expect(blob.del).toHaveBeenCalledWith(url, { token: 'token' });
  });

  it('Vercel Blob: збій при видаленні не ламає запит', async () => {
    blob.del.mockRejectedValue(new Error('offline'));
    await expect(
      new BlobPhotoStorage('token').remove(
        'https://store.public.blob.vercel-storage.com/articles/1.png',
      ),
    ).resolves.toBeUndefined();
  });

  it('диск: файл з’являється і зникає', async () => {
    const storage = new DiskPhotoStorage();
    const url = await storage.save(photo, 'articles');
    const file = join(
      DiskPhotoStorage.directory,
      url.replace(DiskPhotoStorage.url, ''),
    );

    expect(existsSync(file)).toBe(true);
    await storage.remove(url);
    expect(existsSync(file)).toBe(false);
  });
});
