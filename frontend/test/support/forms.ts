import type { Editor } from '@tiptap/react';
import { act, screen } from '@testing-library/react';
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

/**
 * Пише в редактор статті. Набирати текст по літері jsdom не вміє, тому
 * звертаємось до самого редактора, він доступний через свій елемент.
 */
export function writeText(html: string) {
  const box = screen.getByRole('textbox', { name: 'Text' });
  const { editor } = box as HTMLElement & { editor: Editor };
  act(() => {
    editor.commands.setContent(html, { emitUpdate: true });
  });
  return editor;
}
