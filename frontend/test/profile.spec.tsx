import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { openPage } from './support/render';
import {
  anna,
  apiError,
  article,
  author,
  many,
  pageOf,
  server,
  signedIn,
} from './support/server';

const savedTab = () => screen.findByRole('link', { name: 'Saved Articles' });
const cards = () => screen.queryAllByRole('article');

describe('Чужий профіль', () => {
  it('показує автора і його статті без вкладок', async () => {
    signedIn();
    server.use(
      http.get('/api/users/author-5', () => HttpResponse.json(author(5))),
      http.get('/api/users/author-5/articles', ({ request }) =>
        pageOf(many(14, article), request),
      ),
    );
    const { user } = openPage('/authors/author-5');

    expect(
      await screen.findByRole('heading', { name: 'Author 5' }),
    ).toBeVisible();
    expect(screen.getByText('5 articles')).toBeVisible();
    await waitFor(() => expect(cards()).toHaveLength(12));
    expect(screen.queryByRole('link', { name: 'Saved Articles' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Load More' }));
    await waitFor(() => expect(cards()).toHaveLength(14));
  });

  it('параметр tab=saved на чужому профілі нічого не змінює', async () => {
    server.use(
      http.get('/api/users/author-5', () => HttpResponse.json(author(5))),
      http.get('/api/users/author-5/articles', () => pageOf([article(1)])),
    );
    openPage('/authors/author-5?tab=saved');

    expect(await screen.findByText('Title 1')).toBeVisible();
  });

  it('для неіснуючого автора показує 404', async () => {
    server.use(
      http.get('/api/users/:id', () => apiError(404, 'Author not found')),
    );
    openPage('/authors/nobody');

    expect(await screen.findByText('Page not found')).toBeVisible();
  });
});

describe('Підписка', () => {
  beforeEach(() => {
    server.use(
      http.get('/api/users/author-5', () => HttpResponse.json(author(5))),
      http.get('/api/users/author-5/articles', () => pageOf([])),
    );
  });

  it('на автора можна підписатись і відписатись', async () => {
    signedIn();
    const calls: string[] = [];
    const answer = ({ request }: { request: Request }) => {
      calls.push(request.method);
      return new HttpResponse(null, { status: 204 });
    };
    server.use(
      http.post('/api/users/me/subscriptions/author-5', answer),
      http.delete('/api/users/me/subscriptions/author-5', answer),
    );
    const { user } = openPage('/authors/author-5');
    const button = await screen.findByRole('button', { name: 'Subscribe' });
    await waitFor(() => expect(button).toBeEnabled());

    await user.click(button);
    await user.click(
      await screen.findByRole('button', { name: 'Unsubscribe' }),
    );

    expect(
      await screen.findByRole('button', { name: 'Subscribe' }),
    ).toBeEnabled();
    expect(calls).toEqual(['POST', 'DELETE']);
  });

  it('гостю пропонує увійти', async () => {
    const { user } = openPage('/authors/author-5');

    await user.click(await screen.findByRole('button', { name: 'Subscribe' }));

    expect(screen.getByRole('dialog')).toHaveAccessibleName(
      'Error while subscribing',
    );
  });
});

describe('Свій профіль', () => {
  beforeEach(() => {
    signedIn();
    server.use(
      http.get('/api/users/anna', () =>
        HttpResponse.json({ ...anna, articlesCount: 1 }),
      ),
      http.get('/api/users/anna/articles', () => pageOf([article(1)])),
    );
  });

  it('спершу відкриває My Articles', async () => {
    openPage('/profile');

    expect(await screen.findByText('Title 1')).toBeVisible();
    expect(screen.getByRole('link', { name: 'My Articles' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('збережену статтю можна прибрати зі списку', async () => {
    let saved = [article(7), article(8)];
    server.use(
      http.get('/api/users/me/saved', () => pageOf(saved)),
      http.get('/api/users/me/saved/ids', () =>
        HttpResponse.json(saved.map(({ id }) => id)),
      ),
      http.delete('/api/users/me/saved/:id', ({ params }) => {
        saved = saved.filter(({ id }) => id !== params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = openPage('/profile');
    await user.click(await savedTab());

    expect(await screen.findByText('Title 7')).toBeVisible();
    expect(screen.queryByText('Title 1')).toBeNull();
    await waitFor(() =>
      expect(
        screen.getAllByRole('button', { name: 'Save article', pressed: true }),
      ).toHaveLength(2),
    );

    await user.click(
      screen.getAllByRole('button', { name: 'Save article' })[0]!,
    );

    await waitFor(() => expect(screen.queryByText('Title 7')).toBeNull());
    expect(screen.getByText('Title 8')).toBeVisible();
  });

  it('показує підписки, а кнопки підписки на себе немає', async () => {
    server.use(
      http.get('/api/users/me/subscriptions', () => pageOf([author(5)])),
    );
    const { user, path } = openPage('/profile');
    await user.click(
      await screen.findByRole('link', { name: 'Subscriptions' }),
    );

    const link = await screen.findByRole('link', { name: 'Author 5' });
    expect(screen.queryByRole('button', { name: /subscribe/i })).toBeNull();
    await user.click(link);
    expect(path()).toBe('/authors/author-5');
  });

  it('порожні вкладки підказують, що робити', async () => {
    server.use(
      http.get('/api/users/anna/articles', () => pageOf([])),
      http.get('/api/users/me/saved', () => pageOf([])),
    );
    const { user } = openPage('/profile');
    expect(await screen.findByText('Write your first article')).toBeVisible();

    await user.click(await savedTab());

    expect(await screen.findByText('Save your first article')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Go to articles' })).toBeVisible();
  });
});
