import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

/** Заповнює форму реєстрації, відправляє її вже сам тест. */
export async function fillRegister(
  user: UserEvent,
  { name = 'Anna', email = 'anna@example.com', password = 'Passw0rd!' } = {},
) {
  await user.type(await screen.findByLabelText('Enter your name'), name);
  await user.type(screen.getByLabelText('Enter your email address'), email);
  await user.type(screen.getByLabelText('Create a strong password'), password);
  await user.type(screen.getByLabelText('Repeat your password'), password);
}

export const photo = (name = 'photo.png', type = 'image/png', size = 10) =>
  new File([new Uint8Array(size)], name, { type });
