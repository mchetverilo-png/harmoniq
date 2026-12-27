import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import type { Article } from '../src/articles/article.entity.js';
import { SavedArticle } from '../src/articles/saved-article.entity.js';
import { createTestApp } from './support/app.js';
import { createArticle } from './support/articles.js';
import { registerUser } from './support/users.js';

describe('Список статей', () => {
  let app: NestExpressApplication;
  let articles: Article[];

  const get = (path: string) =>
    request(app.getHttpServer()).get(`/api/${path}`);
  const titles = async (query: string) => {
    const { body } = await get(`articles?${query}`).expect(200);
    return body.items.map(({ title }: Article) => title);
  };

  beforeAll(async () => {
    app = await createTestApp();
    const db = app.get(DataSource);
    const anna = await registerUser(app, 'Anna');
    const oleh = await registerUser(app, 'Oleh');

    articles = [];
    for (const [title, publishedOn] of [
      ['Old', '2026-01-01'],
      ['Middle', '2026-06-01'],
      ['Middle too', '2026-06-01'],
      ['New', '2026-12-01'],
    ]) {
      articles.push(await createArticle(db, anna.id, { title, publishedOn }));
    }

    const [old, middle] = articles;
    await db.getRepository(SavedArticle).insert([
      { userId: anna.id, articleId: old.id },
      { userId: oleh.id, articleId: old.id },
      { userId: oleh.id, articleId: middle.id },
    ]);
  });

  afterAll(() => app?.close());

  it('спершу нові, з автором, початком тексту і загальною кількістю', async () => {
    const { body } = await get('articles').expect(200);

    expect(body).toMatchObject({ total: 4, page: 1, limit: 12 });
    expect(body.items[0]).toEqual({
      id: articles[3].id,
      title: 'New',
      excerpt: expect.stringMatching(/^A calm text.{100,150}\w\.*$/),
      photoUrl: articles[3].photoUrl,
      publishedOn: '2026-12-01',
      author: { id: expect.any(String), name: 'Anna', avatarUrl: null },
    });
  });

  it('сортує за датою в обидва боки', async () => {
    expect(await titles('sort=newest')).toEqual([
      'New',
      'Middle too',
      'Middle',
      'Old',
    ]);
    expect(await titles('sort=oldest')).toEqual([
      'Old',
      'Middle',
      'Middle too',
      'New',
    ]);
  });

  it('popular: за кількістю збережень, решта за датою', async () => {
    expect(await titles('category=popular')).toEqual([
      'Old',
      'Middle',
      'New',
      'Middle too',
    ]);
  });

  it.each(['general', 'popular'])(
    'сторінки %s не повторюють і не гублять статей',
    async (category) => {
      const pages = await Promise.all(
        [1, 2, 3].map((page) =>
          titles(`category=${category}&limit=2&page=${page}`),
        ),
      );
      expect(pages.map(({ length }) => length)).toEqual([2, 2, 0]);
      expect(new Set(pages.flat()).size).toBe(4);
    },
  );

  it.each(['page=0', 'page=abc', 'limit=51', 'category=best', 'sort=random'])(
    '%s - 400',
    async (query) => {
      const { body } = await get(`articles?${query}`).expect(400);
      expect(body.errors).toHaveProperty(query.split('=')[0]);
    },
  );

  it('стаття за id приходить з повним текстом', async () => {
    const { body } = await get(`articles/${articles[0].id}`).expect(200);
    expect(body).toMatchObject({ title: 'Old', text: articles[0].text });
  });

  it.each([randomUUID(), 'abc'])('статті %s немає - 404', async (id) => {
    await get(`articles/${id}`).expect(404);
  });

  it('рекомендації: три різні статті, поточної серед них немає', async () => {
    const [current, ...others] = articles.map(({ id }) => id);
    const { body } = await get(`articles/${current}/recommended`).expect(200);
    const ids = body.map(({ id }: Article) => id);
    expect(new Set(ids)).toEqual(new Set(others));
  });

  it('категорії', async () => {
    const { body } = await get('categories').expect(200);
    expect(body).toEqual([
      { id: 'popular', name: 'Popular' },
      { id: 'general', name: 'All' },
    ]);
  });
});
