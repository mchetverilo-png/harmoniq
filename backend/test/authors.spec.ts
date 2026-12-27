import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { SavedArticle } from '../src/articles/saved-article.entity.js';
import type { AuthorDto } from '../src/users/user.dto.js';
import { createTestApp } from './support/app.js';
import { createArticle } from './support/articles.js';
import { registerUser } from './support/users.js';

describe('Автори', () => {
  let app: NestExpressApplication;
  let anna: { id: string };
  let oleh: { id: string };
  let reader: { id: string };

  const get = (path: string) =>
    request(app.getHttpServer()).get(`/api/users${path}`);
  const names = async (query: string) => {
    const { body } = await get(`?${query}`).expect(200);
    return body.items.map(({ name }: AuthorDto) => name);
  };

  beforeAll(async () => {
    app = await createTestApp();
    const db = app.get(DataSource);
    oleh = await registerUser(app, 'Oleh');
    anna = await registerUser(app, 'Anna');
    reader = await registerUser(app, 'Reader');

    await createArticle(db, anna.id, { title: 'First' });
    await createArticle(db, anna.id, { title: 'Second' });
    const { id } = await createArticle(db, oleh.id, { title: 'Popular one' });
    await db.getRepository(SavedArticle).insert([
      { userId: reader.id, articleId: id },
      { userId: anna.id, articleId: id },
    ]);
  });

  afterAll(() => app?.close());

  it('у списку лише ті, хто щось опублікував, з кількістю статей', async () => {
    const { body } = await get('').expect(200);
    expect(body).toEqual({
      items: [
        { id: anna.id, name: 'Anna', avatarUrl: null, articlesCount: 2 },
        { id: oleh.id, name: 'Oleh', avatarUrl: null, articlesCount: 1 },
      ],
      total: 2,
      page: 1,
      limit: 20,
    });
  });

  it('список приходить частинами', async () => {
    expect(await names('limit=1&page=1')).toEqual(['Anna']);
    expect(await names('limit=1&page=2')).toEqual(['Oleh']);
    expect(await names('limit=1&page=3')).toEqual([]);
  });

  it('popular: спершу той, чиї статті зберігають частіше', async () => {
    expect(await names('sort=popular')).toEqual(['Oleh', 'Anna']);
  });

  it('у профілі немає email', async () => {
    const { body } = await get(`/${reader.id}`).expect(200);
    expect(body).toEqual({
      id: reader.id,
      name: 'Reader',
      avatarUrl: null,
      articlesCount: 0,
    });
  });

  it('статті автора - лише його', async () => {
    const { body } = await get(`/${anna.id}/articles?limit=1`).expect(200);
    expect(body.total).toBe(2);
    expect(body.items).toHaveLength(1);
    expect(body.items[0].author.id).toBe(anna.id);
  });

  it('невідомий автор - 404', async () => {
    await get(`/${randomUUID()}`).expect(404);
    await get(`/${randomUUID()}/articles`).expect(404);
    await get('/abc').expect(404);
  });
});
