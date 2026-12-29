import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { openPage } from './support/render';
import { apiError, article, fullArticle, server } from './support/server';

describe('Сторінка статті', () => {
  beforeEach(() => {
    server.use(
      http.get('/api/articles/:id', ({ params }) =>
        HttpResponse.json(
          fullArticle(
            Number(String(params.id).split('-')[1]),
            'First line\n\nSecond line',
          ),
        ),
      ),
      http.get('/api/articles/:id/recommended', () =>
        HttpResponse.json([article(2), article(3), article(4)]),
      ),
    );
  });

  it('показує статтю, автора і дату', async () => {
    openPage('/articles/article-1');

    expect(
      await screen.findByRole('heading', { name: 'Title 1' }),
    ).toBeVisible();
    // переноси рядків лишаються в тексті, показує їх white-space
    expect(screen.getByText(/First line/).textContent).toBe(
      'First line\n\nSecond line',
    );
    expect(screen.getByText('27.12.2026')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Author 1' })).toHaveAttribute(
      'href',
      '/authors/author-1',
    );
    expect(document.title).toBe('Title 1 | Harmoniq');
  });

  it('з рекомендації можна перейти на іншу статтю', async () => {
    const { user, path } = openPage('/articles/article-1');
    const list = await screen.findByRole('list', { name: /interested/ });
    expect(within(list).getAllByRole('link')).toHaveLength(3);

    await user.click(within(list).getByRole('link', { name: /Title 3/ }));

    expect(
      await screen.findByRole('heading', { name: 'Title 3' }),
    ).toBeVisible();
    expect(path()).toBe('/articles/article-3');
  });

  it('гостю кнопка Save пропонує увійти', async () => {
    const { user } = openPage('/articles/article-1');

    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(screen.getByRole('dialog')).toHaveAccessibleName(
      'Error while saving',
    );
  });

  it('для неіснуючої статті показує 404 без зайвих повідомлень', async () => {
    server.use(
      http.get('/api/articles/:id', () => apiError(404, 'Article not found')),
    );
    openPage('/articles/article-1');

    expect(await screen.findByText('Page not found')).toBeVisible();
    expect(screen.queryByText('Article not found')).toBeNull();
  });

  it('після збою можна спробувати ще раз', async () => {
    server.use(
      http.get('/api/articles/:id', () => apiError(500, 'Oops'), {
        once: true,
      }),
    );
    const { user } = openPage('/articles/article-1');

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Title 1' })).toBeVisible(),
    );
  });
});
