import { screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { openPage } from './support/render';
import { apiError, article, many, pageOf, server } from './support/server';

const cards = () => screen.queryAllByRole('article');

describe('Сторінка статей', () => {
  const fifteen = () =>
    server.use(
      http.get('/api/articles', ({ request }) =>
        pageOf(many(15, article), request),
      ),
    );

  it('показує кількість і перемикає сторінки', async () => {
    fifteen();
    const { user, search } = openPage('/articles');

    expect(await screen.findByText('15 articles')).toBeVisible();
    expect(cards()).toHaveLength(12);

    await user.click(screen.getByRole('link', { name: 'Page 2' }));

    await waitFor(() => expect(cards()).toHaveLength(3));
    expect(search()).toBe('?page=2');
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.queryByRole('link', { name: 'Next page' })).toBeNull();

    await user.click(screen.getByRole('link', { name: 'Previous page' }));
    await waitFor(() => expect(cards()).toHaveLength(12));
    expect(search()).toBe('');
  });

  it.each([
    ['page=99', '?page=2', 3],
    ['page=-1', '?page=-1', 12],
    ['page=abc', '?page=abc', 12],
  ])('адреса з %s нічого не ламає', async (query, expected, count) => {
    fifteen();
    const { search } = openPage(`/articles?${query}`);

    await waitFor(() => expect(cards()).toHaveLength(count));
    expect(search()).toBe(expected);
  });

  it('довгий список сторінок скорочує', async () => {
    server.use(
      http.get('/api/articles', ({ request }) =>
        pageOf(many(120, article), request),
      ),
    );
    openPage('/articles?page=5');

    const pages = await screen.findByRole('navigation', { name: 'Pages' });
    expect(pages).toHaveTextContent('1...456...10');
  });

  it('зміна фільтра замінює список', async () => {
    server.use(
      http.get('/api/articles', ({ request }) =>
        request.url.includes('category=popular')
          ? pageOf([article(1)])
          : pageOf([article(2), article(3)]),
      ),
    );
    const { user, search } = openPage('/articles?page=1');
    expect(await screen.findByText('Title 1')).toBeVisible();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Show articles' }),
      'All',
    );

    expect(await screen.findByText('Title 2')).toBeVisible();
    expect(screen.queryByText('Title 1')).toBeNull();
    expect(screen.getByText('2 articles')).toBeVisible();
    // разом із фільтром повертаємось на першу сторінку
    expect(search()).toBe('?filter=all');
  });

  it('для порожнього списку є заглушка', async () => {
    openPage('/articles');

    expect(
      await screen.findByRole('heading', { name: 'Nothing found.' }),
    ).toBeVisible();
    expect(screen.queryByRole('navigation', { name: 'Pages' })).toBeNull();
  });

  it('після збою можна спробувати ще раз', async () => {
    server.use(
      http.get('/api/articles', () => apiError(500, 'Oops'), { once: true }),
      http.get('/api/articles', () => pageOf([article(1)])),
    );
    const { user } = openPage('/articles');

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Title 1')).toBeVisible();
  });
});
