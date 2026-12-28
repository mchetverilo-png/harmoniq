import { screen, within } from '@testing-library/react';
import { http } from 'msw';
import { openPage } from './support/render';
import {
  article,
  author,
  many,
  pageOf,
  server,
  signedIn,
} from './support/server';

describe('Головна', () => {
  it('показує популярні статті й шість авторів із сервера', async () => {
    const queries: string[] = [];
    server.use(
      http.get('/api/articles', ({ request }) => {
        queries.push(new URL(request.url).search);
        return pageOf(many(10, article), request);
      }),
      http.get('/api/users', ({ request }) => {
        queries.push(new URL(request.url).search);
        return pageOf(many(10, author), request);
      }),
    );
    openPage('/');

    expect(
      await screen.findByRole('link', { name: 'Learn more: Title 1' }),
    ).toHaveAttribute('href', '/articles/article-1');
    expect(
      await screen.findByRole('link', { name: 'Author 6' }),
    ).toHaveAttribute('href', '/authors/author-6');
    expect(screen.queryByRole('link', { name: 'Author 7' })).toBeNull();
    expect(queries).toContain('?page=1&limit=4&category=popular');
    expect(queries).toContain('?page=1&limit=6&sort=popular');
  });

  it('кнопка Go to Articles веде до секції популярних статей', async () => {
    openPage('/');

    const link = await screen.findByRole('link', { name: 'Go to Articles' });
    const target = new URL(link.getAttribute('href')!, 'http://localhost').hash;
    const section = document.querySelector<HTMLElement>(target)!;
    expect(
      within(section).getByRole('heading', { name: 'Popular Articles' }),
    ).toBeVisible();
  });

  it('користувачу не пропонує реєструватись', async () => {
    signedIn();
    openPage('/');

    await screen.findByText('Anna');
    expect(screen.queryByRole('link', { name: 'Register' })).toBeNull();
  });
});
