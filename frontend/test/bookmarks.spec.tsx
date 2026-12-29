import { screen, waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { openPage } from './support/render';
import { apiError, article, pageOf, server, signedIn } from './support/server';

const button = () => screen.findByRole('button', { name: 'Save article' });
const noContent = () => new HttpResponse(null, { status: 204 });

describe('Кнопка закладки', () => {
  beforeEach(() => {
    server.use(http.get('/api/articles', () => pageOf([article(1)])));
  });

  it('зберігає статтю, показує індикатор і прибирає її назад', async () => {
    signedIn();
    const calls: string[] = [];
    server.use(
      http.post('/api/users/me/saved/:id', async ({ params }) => {
        calls.push(`save ${String(params.id)}`);
        await delay(50);
        return noContent();
      }),
      http.delete('/api/users/me/saved/:id', ({ params }) => {
        calls.push(`remove ${String(params.id)}`);
        return noContent();
      }),
    );
    const { user } = openPage('/articles');
    await screen.findByText('Anna');
    await waitFor(async () => expect(await button()).toBeEnabled());

    await user.click(await button());
    expect(await button()).toHaveAttribute('aria-busy', 'true');
    await waitFor(async () =>
      expect(await button()).toHaveAttribute('aria-pressed', 'true'),
    );

    await user.click(await button());
    await waitFor(async () =>
      expect(await button()).toHaveAttribute('aria-pressed', 'false'),
    );
    expect(calls).toEqual(['save article-1', 'remove article-1']);
  });

  it('позначає вже збережені статті', async () => {
    signedIn();
    server.use(
      http.get('/api/users/me/saved/ids', () =>
        HttpResponse.json(['article-1']),
      ),
    );
    openPage('/articles');

    await waitFor(async () =>
      expect(await button()).toHaveAttribute('aria-pressed', 'true'),
    );
  });

  it('при помилці стан кнопки не змінюється', async () => {
    signedIn();
    server.use(
      http.post('/api/users/me/saved/:id', () => apiError(500, 'Oops')),
    );
    const { user } = openPage('/articles');
    await screen.findByText('Anna');
    await waitFor(async () => expect(await button()).toBeEnabled());

    await user.click(await button());

    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
    expect(await button()).toHaveAttribute('aria-pressed', 'false');
    expect(await button()).toBeEnabled();
  });

  it('гостю пропонує увійти', async () => {
    const { user, path } = openPage('/articles');

    await user.click(await button());
    const dialog = screen.getByRole('dialog', { name: 'Error while saving' });

    await user.click(screen.getByRole('link', { name: 'Login' }));
    await waitFor(() => expect(path()).toBe('/login'));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  });

  it.each(['хрестик', 'фон', 'Escape'])(
    'модалка для гостя закривається через %s',
    async (way) => {
      const { user } = openPage('/articles');
      await user.click(await button());

      if (way === 'Escape') await user.keyboard('{Escape}');
      else if (way === 'фон') await user.click(screen.getByTestId('backdrop'));
      else await user.click(screen.getByRole('button', { name: 'Close' }));

      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );
});
