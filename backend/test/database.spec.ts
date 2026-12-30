import { DataSource } from 'typeorm';
import { Article } from '../src/articles/article.entity.js';
import { SavedArticle } from '../src/articles/saved-article.entity.js';
import { databaseOptions } from '../src/database/options.js';
import { User } from '../src/users/user.entity.js';
import { testDatabaseUrl } from './support/url.js';

const tables = `SELECT table_name FROM information_schema.tables
  WHERE table_schema = 'public' AND table_name <> 'migrations'`;

describe('База даних', () => {
  let db: DataSource;

  beforeAll(async () => {
    db = await new DataSource(databaseOptions(testDatabaseUrl)).initialize();
    await db.query('TRUNCATE users CASCADE');
  });

  afterAll(() => db?.destroy());

  it('міграції відкочуються до порожньої бази і накочуються знову', async () => {
    for (const _ of db.migrations) await db.undoLastMigration();
    expect(await db.query(tables)).toEqual([]);

    await db.runMigrations();
    expect(await db.query(tables)).toHaveLength(5);
  });

  it('таблиці збігаються з описом у коді', async () => {
    const { upQueries } = await db.driver.createSchemaBuilder().log();
    expect(upQueries.map(({ query }) => query)).toEqual([]);
  });

  it('одну статтю не можна зберегти двічі, а закладка зникає разом зі статтею', async () => {
    const user = await db.getRepository(User).save({
      name: 'Anna',
      email: 'anna@example.com',
      passwordHash: 'hash',
    });
    const article = await db.getRepository(Article).save({
      title: 'Title',
      text: 'Text',
      photoUrl: 'https://example.com/1.jpg',
      publishedOn: '2026-12-27',
      authorId: user.id,
    });
    const saved = db.getRepository(SavedArticle);
    const bookmark = { userId: user.id, articleId: article.id };

    await saved.insert(bookmark);
    await expect(saved.insert(bookmark)).rejects.toThrow(/duplicate key/);

    await db.getRepository(Article).delete(article.id);
    expect(await saved.count()).toBe(0);
  });

  it('старі тексти стають абзацами і повертаються назад', async () => {
    const text = 'One & <two>\nthree\n\nFour';
    const { id: authorId } = await db.getRepository(User).save({
      name: 'Oleh',
      email: 'oleh@example.com',
      passwordHash: 'hash',
    });
    const articles = db.getRepository(Article);
    await db.undoLastMigration();
    const { id } = await articles.save({
      title: 'Old',
      text,
      photoUrl: 'https://example.com/1.jpg',
      publishedOn: '2026-12-27',
      authorId,
    });

    await db.runMigrations();
    expect(await articles.findOneBy({ id })).toHaveProperty(
      'text',
      '<p>One &amp; &lt;two&gt;<br />three</p><p>Four</p>',
    );

    await db.undoLastMigration();
    expect(await articles.findOneBy({ id })).toHaveProperty('text', text);
    await db.runMigrations();
  });
});
