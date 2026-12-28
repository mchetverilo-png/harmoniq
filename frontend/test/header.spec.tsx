import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useUserStore } from '../src/stores/user';
import { openPage } from './support/render';
import { apiError, server, signedIn } from './support/server';

const mainLinks = () =>
  within(screen.getByRole('navigation', { name: 'Main' }))
    .getAllByRole('link')
    .map(({ textContent }) => textContent);

describe('Шапка', () => {
  it('гостю пропонує увійти або зареєструватись', () => {
    openPage('/');

    expect(mainLinks()).toEqual(['Home', 'Articles', 'Creators', 'Log in']);
    expect(screen.getAllByRole('link', { name: 'Join now' })).not.toHaveLength(
      0,
    );
    expect(
      screen.queryByRole('button', { name: 'Log out' }),
    ).not.toBeInTheDocument();
  });

  it('користувачу показує його ім’я і профіль', async () => {
    signedIn();
    openPage('/');

    expect(await screen.findByText('Anna')).toBeInTheDocument();
    expect(mainLinks()).toEqual(['Home', 'Articles', 'Creators', 'My Profile']);
  });

  it('меню на телефоні закривається після переходу та по Escape', async () => {
    const { user } = openPage('/');

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole(
        'link',
        { name: 'Creators' },
      ),
    );
    const burger = await screen.findByRole('button', { name: 'Open menu' });

    await user.click(burger);
    expect(burger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(burger).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Вихід з акаунта', () => {
  async function openLogout() {
    signedIn();
    const page = openPage('/profile');
    await page.user.click(
      await screen.findByRole('button', { name: 'Log out' }),
    );
    return { ...page, dialog: screen.getByRole('dialog') };
  }

  it('завершує сесію і веде на вхід', async () => {
    let requests = 0;
    server.use(
      http.post('/api/auth/logout', () => {
        requests += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user, path, dialog } = await openLogout();

    await user.click(within(dialog).getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(path()).toBe('/login'));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(requests).toBe(1);
    expect(useUserStore.getState().user).toBeNull();
    expect(localStorage.getItem('harmoniq-user')).not.toContain('Anna');
  });

  it('розлогінює на клієнті, навіть якщо сервер відповів помилкою', async () => {
    server.use(http.post('/api/auth/logout', () => apiError(500, 'Oops')));
    const { user, path, dialog } = await openLogout();

    await user.click(within(dialog).getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(path()).toBe('/login'));
    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
    expect(useUserStore.getState().user).toBeNull();
  });

  it.each([
    [
      'Cancel',
      (dialog: HTMLElement) =>
        within(dialog).getByRole('button', { name: 'Cancel' }),
    ],
    [
      'хрестик',
      (dialog: HTMLElement) =>
        within(dialog).getByRole('button', { name: 'Close' }),
    ],
    ['фон', () => screen.getByTestId('backdrop')],
  ])('закривається через %s', async (_, target) => {
    const { user, dialog } = await openLogout();

    await user.click(target(dialog));

    expect(dialog).not.toBeInTheDocument();
    expect(useUserStore.getState().user).not.toBeNull();
  });

  it('закривається по Escape і повертає фокус', async () => {
    const { user, dialog } = await openLogout();

    await user.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out' })).toHaveFocus();
  });
});
