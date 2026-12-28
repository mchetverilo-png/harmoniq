import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { useUserStore } from '../src/stores/user';
import { fillRegister, photo } from './support/forms';
import { openPage } from './support/render';
import { anna, apiError, server, watchForm } from './support/server';

async function openUpload() {
  const page = openPage('/register');
  await fillRegister(page.user);
  await page.user.click(screen.getByRole('button', { name: 'Create account' }));
  await screen.findByRole('heading', { name: 'Upload your photo' });
  return page;
}

const input = () => screen.getByLabelText('Choose a photo');
const save = () => screen.getByRole('button', { name: 'Save' });

describe('Фото при реєстрації', () => {
  it('якщо відкрити /photo напряму, повертає на /register', async () => {
    const { path } = openPage('/photo');

    await screen.findByRole('heading', { name: 'Register' });
    expect(path()).toBe('/register');
  });

  it('без файлу запит не йде', async () => {
    // запит без обробника впав би з помилкою
    const { user, path } = await openUpload();

    await user.click(save());

    expect(input()).toHaveAccessibleDescription('Choose a photo');
    expect(path()).toBe('/photo');
  });

  it.each([
    ['не фото', photo('note.txt', 'text/plain'), /JPEG, PNG or WebP/],
    ['завелике фото', photo('big.png', 'image/png', 1024 * 1024 + 1), /1 MB/],
  ])('не приймає %s', async (_, file, message) => {
    await openUpload();

    // applyAccept: false, бо інший тип людина може вибрати через "Усі файли"
    await userEvent.setup({ applyAccept: false }).upload(input(), file);

    expect(input()).toHaveAccessibleDescription(message);
    expect(screen.queryByAltText('Selected')).not.toBeInTheDocument();
  });

  it('після успіху людина одразу в акаунті', async () => {
    const sent = watchForm();
    server.use(
      http.post('/api/auth/register', () =>
        HttpResponse.json(anna, { status: 201 }),
      ),
    );
    const { user, path } = await openUpload();

    await user.upload(input(), photo());
    expect(screen.getByAltText('Selected')).toBeInTheDocument();
    await user.click(save());

    await waitFor(() => expect(path()).toBe('/'));
    expect(useUserStore.getState().user).toEqual(anna);
    expect(sent().get('email')).toBe('anna@example.com');
    expect(sent().get('avatar')).toBeInstanceOf(File);
    expect(sent().has('repeatPassword')).toBe(false);
  });

  it('із зайнятим email повертає до форми з помилкою біля поля', async () => {
    const message = 'This email is already registered';
    server.use(
      http.post('/api/auth/register', () =>
        apiError(409, message, { email: message }),
      ),
    );
    const { user, path } = await openUpload();

    await user.upload(input(), photo());
    await user.click(save());

    const email = await screen.findByLabelText('Enter your email address');
    expect(path()).toBe('/register');
    expect(email).toHaveValue('anna@example.com');
    expect(email).toHaveAccessibleDescription(message);
  });

  it('при помилці сервера показує повідомлення і лишає фото', async () => {
    server.use(http.post('/api/auth/register', () => apiError(500, 'Oops')));
    const { user } = await openUpload();

    await user.upload(input(), photo());
    await user.click(save());

    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
    expect(screen.getByAltText('Selected')).toBeInTheDocument();
  });
});
