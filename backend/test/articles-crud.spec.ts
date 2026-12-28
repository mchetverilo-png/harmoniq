import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { Article } from '../src/articles/article.entity.js';
import { PhotoStorage } from '../src/photos/photo-storage.js';
import { createTestApp } from './support/app.js';
import { samplePhotos } from './support/photos.js';
import type { MemoryPhotoStorage } from './support/photos.js';
import { registerUser } from './support/users.js';

const text = 'a'.repeat(100);
const html = `<p>${text}</p>`;

describe('Створення, редагування і видалення статті', () => {
  let app: NestExpressApplication;
  let db: DataSource;
  let storage: MemoryPhotoStorage;
  let anna: { id: string; cookie: string };
  let oleh: { id: string; cookie: string };

  const api = () => request(app.getHttpServer());

  function publish(fields: Record<string, string> = {}, cookie = anna.cookie) {
    const all = { title: 'Title', text, publishedOn: '2026-12-27', ...fields };
    return api().post('/api/articles').set('Cookie', cookie).field(all);
  }
  const publishWithPhoto = (fields?: Record<string, string>) =>
    publish(fields).attach('photo', samplePhotos.jpg, 'photo.jpg');

  beforeAll(async () => {
    app = await createTestApp();
    db = app.get(DataSource);
    storage = app.get(PhotoStorage);
    anna = await registerUser(app, 'Anna');
    oleh = await registerUser(app, 'Oleh');
  });

  beforeEach(async () => {
    storage.photos.clear();
    await db.query('TRUNCATE articles CASCADE');
  });

  afterEach(() => vi.restoreAllMocks());
  afterAll(() => app?.close());

  it('публікує статтю, автор - той, хто увійшов', async () => {
    const { body } = await publishWithPhoto({ title: '  Title ' }).expect(201);

    expect(body).toMatchObject({
      title: 'Title',
      text: html,
      publishedOn: '2026-12-27',
      author: { id: anna.id, name: 'Anna' },
    });
    expect(storage.photos.has(body.photoUrl)).toBe(true);
    await api().get(`/api/articles/${body.id}`).expect(200, body);
  });

  it('автора не можна вписати самому', async () => {
    const { body } = await publishWithPhoto({ authorId: oleh.id }).expect(400);
    expect(body.errors).toHaveProperty('authorId');
  });

  it.each([
    ['title', 'ab'],
    ['title', 'a'.repeat(49)],
    ['text', 'a'.repeat(99)],
    ['text', 'a'.repeat(4001)],
    ['publishedOn', '27.12.2026'],
    ['publishedOn', '2026-02-30'],
    ['publishedOn', '2026-12-27T10:00:00Z'],
    ['publishedOn', '0000-01-01'],
  ])('неправильне поле %s: %.20s - 400', async (field, value) => {
    const { body } = await publishWithPhoto({ [field]: value }).expect(400);
    expect(Object.keys(body.errors)).toEqual([field]);
    expect(storage.photos.size).toBe(0);
  });

  it('новий рядок з форми рахується як один символ', async () => {
    const lines = 'a\r\n'.repeat(1999) + 'bc';
    const { body } = await publishWithPhoto({ text: lines }).expect(201);
    expect(body.text).toBe(`<p>${lines.replaceAll('\r\n', '<br />')}</p>`);
  });

  it('форматування лишається, а небезпечне зникає', async () => {
    const dirty = `<h2>Title</h2><p onclick="hack()"><strong>${text}</strong>
      <a href="https://example.com">good</a><a href="javascript:hack()">bad</a>
      <script>hack()</script><img src="x" onerror="hack()"></p>`;
    const { body } = await publishWithPhoto({ text: dirty }).expect(201);

    expect(body.text).toContain(`<h2>Title</h2><p><strong>${text}</strong>`);
    expect(body.text).toContain(
      '<a href="https://example.com" target="_blank"',
    );
    expect(body.text).not.toMatch(/hack|script|onerror|<img/);
    expect(body.excerpt).toMatch(/^Title a+/);
  });

  it('ліміт рахується за текстом без тегів', async () => {
    const wrap = (length: number) =>
      `<p><strong>${'a'.repeat(length)}</strong></p>`;

    await publishWithPhoto({ text: wrap(99) }).expect(400);
    await publishWithPhoto({ text: wrap(4000) }).expect(201);
    await publishWithPhoto({ text: wrap(4001) }).expect(400);
    await publishWithPhoto({
      text: `<p>${text}</p>${'<p></p>'.repeat(6000)}`,
    }).expect(400);
  });

  it('знаки < і & у звичайному тексті не губляться', async () => {
    const { body } = await publishWithPhoto({
      text: `5 < 6 & 7 > 2 ${text}`,
    }).expect(201);
    expect(body.text).toBe(`<p>5 &lt; 6 &amp; 7 &gt; 2 ${text}</p>`);
    expect(body.excerpt).toMatch(/^5 < 6 & 7 > 2/);
  });

  it('без фото - 400, без входу - 401', async () => {
    const { body } = await publish().expect(400);
    expect(body.errors).toEqual({ photo: 'Add a photo' });
    await publish({}, '').expect(401);
  });

  it('якщо база не записала статтю, фото прибирається', async () => {
    vi.spyOn(db.getRepository(Article), 'save').mockRejectedValue(
      new Error('no connection'),
    );
    await publishWithPhoto().expect(500);
    expect(storage.photos.size).toBe(0);
  });

  describe('готова стаття', () => {
    let id: string;
    let photoUrl: string;

    const patch = (cookie = anna.cookie, target = id) =>
      api().patch(`/api/articles/${target}`).set('Cookie', cookie);
    const remove = (cookie = anna.cookie, target = id) =>
      api().delete(`/api/articles/${target}`).set('Cookie', cookie);

    beforeEach(async () => {
      ({
        body: { id, photoUrl },
      } = await publishWithPhoto().expect(201));
    });

    it('змінюється лише передане поле', async () => {
      const { body } = await patch().send({ title: 'New title' }).expect(200);
      expect(body).toMatchObject({ title: 'New title', text: html, photoUrl });
      await api().get(`/api/articles/${id}`).expect(200, body);
    });

    it('нове фото замінює старе', async () => {
      const { body } = await patch()
        .attach('photo', samplePhotos.png, 'photo.png')
        .expect(200);
      expect([...storage.photos.keys()]).toEqual([body.photoUrl]);
      expect(body.photoUrl).toMatch(/\.png$/);
    });

    it('порожнє або неправильне значення - 400', async () => {
      await patch().send({ title: null }).expect(400);
      await patch().send({ text: 'short' }).expect(400);
    });

    it('разом зі статтею видаляється її фото', async () => {
      await remove().expect(204);
      await api().get(`/api/articles/${id}`).expect(404);
      expect(storage.photos.size).toBe(0);
    });

    it('чужу статтю не можна ні змінити, ні видалити - 403', async () => {
      await patch(oleh.cookie).send({ title: 'Mine now' }).expect(403);
      await remove(oleh.cookie).expect(403);
      const { body } = await api().get(`/api/articles/${id}`).expect(200);
      expect(body.title).toBe('Title');
      expect(storage.photos.has(photoUrl)).toBe(true);
    });

    it('без входу - 401, неіснуюча - 404', async () => {
      await patch('').send({ title: 'Mine now' }).expect(401);
      await remove('').expect(401);
      await patch(anna.cookie, randomUUID())
        .send({ title: 'Title' })
        .expect(404);
      await remove(anna.cookie, randomUUID()).expect(404);
    });
  });
});
