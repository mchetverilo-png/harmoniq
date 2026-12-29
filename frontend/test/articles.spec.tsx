import { screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { openPage } from './support/render';
import { apiError, article, many, pageOf, server } from './support/server';

const cards = () => screen.queryAllByRole('article');
const loadMore = () => screen.queryByRole('button', { name: 'Load More' });

describe('Сторінка статей', () => {
  it('показує кількість і довантажує решту', async () => {
    server.use(
      http.get('/api/articles', ({ request }) =>
        pageOf(many(15, article), request),
      ),
    );
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    const { user } = openPage('/articles');

    expect(await screen.findByText('15 articles')).toBeVisible();
    expect(cards()).toHaveLength(12);
    scroll.mockClear();

    await user.click(loadMore()!);

    await waitFor(() => expect(cards()).toHaveLength(15));
    expect(loadMore()).toBeNull();
    // нові статті одразу перед очима
    expect(scroll.mock.contexts[0]).toHaveTextContent('Title 13');
  });

  it('зміна фільтра замінює список', async () => {
    server.use(
      http.get('/api/articles', ({ request }) =>
        request.url.includes('category=popular')
          ? pageOf([article(1)])
          : pageOf([article(2), article(3)]),
      ),
    );
    const { user } = openPage('/articles');
    expect(await screen.findByText('Title 1')).toBeVisible();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Show articles' }),
      'All',
    );

    expect(await screen.findByText('Title 2')).toBeVisible();
    expect(screen.queryByText('Title 1')).toBeNull();
    expect(screen.getByText('2 articles')).toBeVisible();
  });

  it('для порожнього списку є заглушка', async () => {
    openPage('/articles');

    expect(
      await screen.findByRole('heading', { name: 'Nothing found.' }),
    ).toBeVisible();
    expect(loadMore()).toBeNull();
  });

  it('помилка довантаження лишає список і кнопку', async () => {
    server.use(
      http.get('/api/articles', ({ request }) =>
        request.url.includes('page=2')
          ? apiError(500, 'Oops')
          : pageOf(many(15, article), request),
      ),
    );
    const { user } = openPage('/articles');
    await screen.findByText('Title 1');

    await user.click(loadMore()!);

    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
    expect(cards()).toHaveLength(12);
    expect(loadMore()).toBeEnabled();
  });
});
