import { DataSource } from 'typeorm';
import { toPlainText } from '../src/articles/article-text.js';
import { Article } from '../src/articles/article.entity.js';
import { SavedArticle } from '../src/articles/saved-article.entity.js';
import { databaseOptions } from '../src/database/options.js';
import { seed } from '../src/database/seed/seed.js';
import { User } from '../src/users/user.entity.js';
import { testDatabaseUrl } from './support/url.js';

describe('Тестові дані', () => {
  let db: DataSource;

  beforeAll(async () => {
    db = await new DataSource(databaseOptions(testDatabaseUrl)).initialize();
    await db.query('TRUNCATE users CASCADE');
  });

  afterAll(() => db?.destroy());

  it('авторів щонайменше 25, статей 40, повторний запуск нічого не додає', async () => {
    const count = () =>
      Promise.all(
        [User, Article, SavedArticle].map((entity) =>
          db.getRepository(entity).count(),
        ),
      );

    await seed(db);
    const [authors, articles, saved] = await count();
    expect(authors).toBeGreaterThanOrEqual(25);
    expect(articles).toBeGreaterThanOrEqual(40);
    expect(saved).toBeGreaterThan(0);

    await seed(db);
    expect(await count()).toEqual([authors, articles, saved]);
  });

  it('статті вкладаються в межі ТЗ, а кожен автор щось написав', async () => {
    const articles = await db.getRepository(Article).find();
    for (const { title, text } of articles) {
      expect(title.length).toBeGreaterThanOrEqual(3);
      expect(title.length).toBeLessThanOrEqual(48);
      const { length } = toPlainText(text);
      expect(length).toBeGreaterThanOrEqual(100);
      expect(length).toBeLessThanOrEqual(4000);
    }
    expect(new Set(articles.map(({ authorId }) => authorId)).size).toBe(
      await db.getRepository(User).count(),
    );
  });
});
