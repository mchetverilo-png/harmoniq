import { screen } from '@testing-library/react';
import { useUserStore } from '../src/stores/user';
import { openPage } from './support/render';

const anna = { id: '1', name: 'Anna', avatarUrl: null };

describe('Маршрути', () => {
  it('гість з /create потрапляє на /login', async () => {
    const { path } = openPage('/create');

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeVisible();
    expect(path()).toBe('/login');
  });

  it('користувач бачить сторінку створення статті', async () => {
    useUserStore.getState().setUser(anna);
    openPage('/create');

    expect(
      await screen.findByRole('heading', { name: 'Create an article' }),
    ).toBeVisible();
  });

  it.each(['/login', '/register', '/photo'])(
    'користувача з %s повертає на головну',
    async (address) => {
      useUserStore.getState().setUser(anna);
      const { path } = openPage(address);

      await screen.findByRole('heading', { level: 1 });
      expect(path()).toBe('/');
    },
  );

  it('на невідомій адресі показує 404', async () => {
    const { user, path } = openPage('/nothing-here');

    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
    expect(document.title).toBe('Page not found | Harmoniq');

    await user.click(screen.getByRole('link', { name: 'Go to the main page' }));
    expect(path()).toBe('/');
  });
});
