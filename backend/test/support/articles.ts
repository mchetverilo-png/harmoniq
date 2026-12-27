import type { DataSource } from 'typeorm';
import { Article } from '../../src/articles/article.entity.js';

let counter = 0;

/** Кладе статтю прямо в базу, без запиту до API. */
export function createArticle(
  db: DataSource,
  authorId: string,
  data: Partial<Article> = {},
) {
  counter += 1;
  return db.getRepository(Article).save({
    title: `Article ${counter}`,
    text: 'A calm text about small things. '.repeat(8).trim(),
    photoUrl: `https://photos.test/articles/${counter}.jpg`,
    publishedOn: '2026-12-01',
    authorId,
    ...data,
  });
}
