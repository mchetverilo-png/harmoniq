import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { request } from '../src/api/http';
import { useUserStore } from '../src/stores/user';
import { openPage } from './support/render';
import { anna, apiError, server, signedIn } from './support/server';

describe('Стан користувача', () => {
  it('після оновлення сторінки лишає людину в акаунті', async () => {
    signedIn();
    const { path } = openPage('/create');

    await screen.findByRole('heading', { name: 'Create an article' });
    expect(path()).toBe('/create');
    expect(useUserStore.getState().user).toEqual(anna);
  });

  it('у localStorage лежать лише дані для шапки', async () => {
    signedIn();
    openPage('/');

    await waitFor(() =>
      expect(localStorage.getItem('harmoniq-user')).toContain('Anna'),
    );
    expect(localStorage.getItem('harmoniq-user')).not.toContain('@');
  });

  it('якщо сесія закінчилась, приватна сторінка веде на вхід', async () => {
    useUserStore.getState().setUser(anna);
    const { path } = openPage('/create');

    await screen.findByRole('heading', { name: 'Login' });
    expect(path()).toBe('/login');
    expect(useUserStore.getState().user).toBeNull();
  });

  it('без зв’язку із сервером не розлогінює, а показує повідомлення', async () => {
    useUserStore.getState().setUser(anna);
    server.use(http.get('/api/users/me', () => HttpResponse.error()));
    openPage('/');

    expect(
      await screen.findByText(/No connection to the server/),
    ).toBeInTheDocument();
    expect(useUserStore.getState().user).toEqual(anna);
  });

  it('помилка сервера показується повідомленням', async () => {
    server.use(http.get('/api/users/me', () => apiError(500, 'stack trace')));
    openPage('/');

    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
  });

  it('поки йде перший запит, видно Loader', async () => {
    openPage('/');

    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    await waitFor(() =>
      expect(screen.queryByText('Loading')).not.toBeInTheDocument(),
    );
  });
});

describe('request', () => {
  it('передає помилки полів', async () => {
    server.use(
      http.post('/api/test', () => apiError(400, 'Wrong data', { name: 'No' })),
    );

    await expect(
      request('/test', { method: 'POST', body: {} }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Wrong data',
      errors: { name: 'No' },
    });
  });

  it('на 204 нічого не повертає', async () => {
    server.use(
      http.delete('/api/test', () => new HttpResponse(null, { status: 204 })),
    );

    await expect(
      request('/test', { method: 'DELETE' }),
    ).resolves.toBeUndefined();
  });
});
