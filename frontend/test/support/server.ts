import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { Article, ArticleCard, Author } from '../../src/api/types';

export const anna = { id: 'anna', name: 'Anna', avatarUrl: null };

export const apiError = (
  statusCode: number,
  message: string,
  errors?: Record<string, string>,
) => HttpResponse.json({ statusCode, message, errors }, { status: statusCode });

export const article = (n: number): ArticleCard => ({
  id: `article-${n}`,
  title: `Title ${n}`,
  excerpt: `Excerpt ${n}`,
  photoUrl: `/photo-${n}.jpg`,
  publishedOn: '2026-12-27',
  author: { id: `author-${n}`, name: `Author ${n}`, avatarUrl: null },
});

export const me = { ...anna, email: 'anna@example.com' };

export const author = (n: number): Author => ({
  id: `author-${n}`,
  name: `Author ${n}`,
  avatarUrl: null,
  articlesCount: n,
});

export const fullArticle = (n: number, text = `Text ${n}`): Article => ({
  ...article(n),
  text,
});

/** Кілька однакових за формою записів: many(3, article). */
export const many = <T>(count: number, make: (n: number) => T) =>
  Array.from({ length: count }, (_, index) => make(index + 1));

/** Сторінка списку. Без запиту віддає всі записи одразу. */
export function pageOf<T>(all: T[], request?: Request) {
  const query = new URL(request?.url ?? 'http://localhost').searchParams;
  const page = Number(query.get('page') ?? 1);
  const limit = Number(query.get('limit') ?? 50);
  return HttpResponse.json({
    items: all.slice((page - 1) * limit, page * limit),
    total: all.length,
    page,
    limit,
  });
}

/** Відповіді за замовчуванням: гість на порожньому сайті. */
export const server = setupServer(
  http.get('/api/users/me', () => apiError(401, 'Log in first')),
  http.get('/api/users/me/saved/ids', () => HttpResponse.json([])),
  http.get('/api/users/me/subscriptions/ids', () => HttpResponse.json([])),
  http.get('/api/articles', () => pageOf([])),
  http.get('/api/users', () => pageOf([])),
);

/** Сервер впізнає Анну, а сайт пам'ятає її з минулого разу. */
export function signedIn() {
  server.use(http.get('/api/users/me', () => HttpResponse.json(me)));
}

/**
 * Повертає функцію, яка дістає останню відправлену форму. Сам msw її
 * прочитати не може: FormData з jsdom для Node.js чужа.
 */
export function watchForm() {
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  return () =>
    fetchSpy.mock.calls
      .map(([, options]) => options?.body)
      .findLast((body) => body instanceof FormData)!;
}
