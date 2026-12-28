import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { photo } from './support/forms';
import { openPage } from './support/render';
import { apiError, me, server, signedIn, watchForm } from './support/server';

describe('Зміна імені й фото', () => {
  async function openModal() {
    signedIn();
    const page = openPage('/');
    await page.user.click(
      await screen.findByRole('button', { name: 'Edit profile: Anna' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Edit profile' });
    return {
      ...page,
      dialog,
      name: within(dialog).getByLabelText('Your name'),
    };
  }

  it('показує нове фото одразу, а після збереження оновлює шапку', async () => {
    server.use(
      http.patch('/api/users/me', () =>
        HttpResponse.json({ ...me, name: 'Ann' }),
      ),
    );
    const { user, dialog, name } = await openModal();
    expect(name).toHaveValue('Anna');

    await user.upload(within(dialog).getByLabelText('Choose a photo'), photo());
    expect(within(dialog).getByAltText('Selected')).toBeInTheDocument();

    await user.clear(name);
    await user.type(name, 'Ann');
    const form = watchForm();
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(
      screen.getByRole('button', { name: 'Edit profile: Ann' }),
    ).toBeInTheDocument();
    expect(form().get('name')).toBe('Ann');
    expect(form().get('avatar')).toBeInstanceOf(File);
  });

  it('помилку сервера показує біля поля і не закривається', async () => {
    server.use(
      http.patch('/api/users/me', () =>
        apiError(400, 'Check the form', { name: 'Bad name' }),
      ),
    );
    const { user, dialog } = await openModal();

    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await within(dialog).findByText('Bad name')).toBeVisible();
  });

  it.each(['хрестик', 'фон', 'Escape'])(
    'закривається через %s',
    async (way) => {
      const { user, dialog } = await openModal();

      if (way === 'Escape') await user.keyboard('{Escape}');
      else if (way === 'фон') await user.click(screen.getByTestId('backdrop'));
      else
        await user.click(within(dialog).getByRole('button', { name: 'Close' }));

      expect(dialog).not.toBeInTheDocument();
    },
  );
});
