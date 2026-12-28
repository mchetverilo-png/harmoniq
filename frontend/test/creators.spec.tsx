import { screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { openPage } from './support/render';
import { author, many, pageOf, server } from './support/server';

const authors = () => screen.queryAllByRole('link', { name: /^Author \d+$/ });

describe('Сторінка авторів', () => {
  it('показує по 20 авторів і довантажує решту', async () => {
    server.use(
      http.get('/api/users', ({ request }) =>
        pageOf(many(25, author), request),
      ),
    );
    const { user } = openPage('/creators');
    await waitFor(() => expect(authors()).toHaveLength(20));

    await user.click(screen.getByRole('button', { name: 'Load More' }));

    await waitFor(() => expect(authors()).toHaveLength(25));
    expect(screen.queryByRole('button', { name: 'Load More' })).toBeNull();
  });

  it('клік веде на профіль автора', async () => {
    server.use(http.get('/api/users', () => pageOf([author(1)])));
    const { user, path } = openPage('/creators');

    await user.click(await screen.findByRole('link', { name: 'Author 1' }));

    await waitFor(() => expect(path()).toBe('/authors/author-1'));
  });

  it('для порожнього списку є заглушка', async () => {
    openPage('/creators');

    expect(
      await screen.findByRole('heading', { name: 'Nothing found.' }),
    ).toBeVisible();
  });
});
