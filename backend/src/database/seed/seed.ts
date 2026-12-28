import { createHash } from 'node:crypto';
import type {
  DataSource,
  ObjectLiteral,
  QueryDeepPartialEntity,
  Repository,
} from 'typeorm';
import { toArticleHtml } from '../../articles/article-text.js';
import { Article } from '../../articles/article.entity.js';
import { SavedArticle } from '../../articles/saved-article.entity.js';
import { User } from '../../users/user.entity.js';
import { names, topics } from './data.js';

// той самий ключ завжди дає той самий id, тому повторний запуск нічого не дублює
function idFor(key: string) {
  const hex = createHash('sha256').update(`harmoniq:${key}`).digest('hex');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `8${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-');
}

const day = 24 * 60 * 60 * 1000;
const firstDay = Date.parse('2026-06-01');

export async function seed(db: DataSource) {
  const users = names.map((name, index) => ({
    id: idFor(`user-${index}`),
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    // не схоже на жоден хеш, тож увійти під цими людьми не можна
    passwordHash: 'seed',
    avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(name)}&backgroundColor=d1e4d8`,
  }));

  const articles = topics.flatMap(({ titles, paragraphs }, topic) =>
    titles.map((title, index) => {
      const number = topic * titles.length + index;
      // пропускаємо щоразу інший абзац, щоб тексти відрізнялися
      const text = paragraphs.filter(
        (_, position) => position !== index % paragraphs.length,
      );
      return {
        id: idFor(`article-${number}`),
        title,
        text: toArticleHtml(text.join('\n\n')),
        photoUrl: `https://picsum.photos/seed/harmoniq-${number}/1200/800`,
        publishedOn: new Date(firstDay + ((number * 29) % 200) * day)
          .toISOString()
          .slice(0, 10),
        authorId: users[(number * 7) % users.length].id,
      };
    }),
  );

  // у перших статей теми закладок більше, щоб було що показати в Popular
  const saved = articles.flatMap((article, index) =>
    users
      .filter((_, user) => (user * 11 + index * 5) % 48 < 24 - (index % 6) * 4)
      .filter(({ id }) => id !== article.authorId)
      .map(({ id }) => ({ userId: id, articleId: article.id })),
  );

  await db.transaction(async (manager) => {
    await insertMissing(manager.getRepository(User), users);
    await insertMissing(manager.getRepository(Article), articles);
    await insertMissing(manager.getRepository(SavedArticle), saved);
  });
}

function insertMissing<T extends ObjectLiteral>(
  repository: Repository<T>,
  rows: QueryDeepPartialEntity<T>[],
) {
  return repository
    .createQueryBuilder()
    .insert()
    .values(rows)
    .orIgnore()
    .execute();
}
