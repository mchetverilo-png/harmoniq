import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useUserStore } from '../src/stores/user';
import { openPage } from './support/render';
import { anna, apiError, server } from './support/server';

const email = () => screen.findByLabelText('Enter your email address');
const password = () => screen.getByLabelText('Enter a password');
const submit = () => screen.getByRole('button', { name: 'Login' });

describe('Вхід', () => {
  it('пише помилки біля полів і не відправляє запит', async () => {
    // запит без обробника впав би з помилкою
    const { user } = openPage('/login');

    await user.type(await email(), 'anna');
    await user.type(password(), '123');
    await user.click(submit());

    await waitFor(async () =>
      expect(await email()).toHaveAccessibleDescription('Enter a valid email'),
    );
    expect(password()).toHaveAccessibleDescription(/8-64 characters/);
  });

  it('після входу веде на головну', async () => {
    let body: unknown;
    server.use(
      http.post('/api/auth/login', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(anna);
      }),
    );
    const { user, path } = openPage('/login');

    await user.type(await email(), 'anna@example.com ');
    await user.type(password(), 'password{Enter}');

    await waitFor(() => expect(path()).toBe('/'));
    expect(body).toEqual({ email: 'anna@example.com', password: 'password' });
    expect(useUserStore.getState().user).toEqual(anna);
  });

  it('неправильний пароль показує повідомлення і лишає форму', async () => {
    server.use(
      http.post('/api/auth/login', () =>
        apiError(401, 'Wrong email or password'),
      ),
    );
    const { user, path } = openPage('/login');

    await user.type(await email(), 'anna@example.com');
    await user.type(password(), 'password{Enter}');

    expect(
      await screen.findByText('Wrong email or password'),
    ).toBeInTheDocument();
    expect(path()).toBe('/login');
    expect(await email()).toHaveValue('anna@example.com');
  });
});
