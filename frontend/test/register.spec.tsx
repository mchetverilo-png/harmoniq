import { screen } from '@testing-library/react';
import { fillRegister } from './support/forms';
import { openPage } from './support/render';

const submit = () => screen.getByRole('button', { name: 'Create account' });

describe('Реєстрація', () => {
  it('порожню форму не пускає далі та пише помилки біля полів', async () => {
    const { user, path } = openPage('/register');

    await screen.findByLabelText('Enter your name');
    await user.click(submit());

    expect(await screen.findByText('Enter your email')).toBeVisible();
    expect(
      screen.getByLabelText('Enter your name'),
    ).toHaveAccessibleDescription('Enter your name');
    expect(screen.getByText('Enter a password')).toBeVisible();
    expect(path()).toBe('/register');
  });

  it('помічає неправильний email і різні паролі', async () => {
    const { user, path } = openPage('/register');

    await fillRegister(user, { email: 'anna@example' });
    await user.type(screen.getByLabelText('Repeat your password'), '1');
    await user.click(submit());

    expect(await screen.findByText('Enter a valid email')).toBeVisible();
    expect(screen.getByText('Passwords do not match')).toBeVisible();
    expect(path()).toBe('/register');
  });

  it('валідна форма веде на /photo', async () => {
    const { user, path } = openPage('/register');

    await fillRegister(user);
    await user.click(submit());

    await screen.findByRole('heading', { name: 'Upload your photo' });
    expect(path()).toBe('/photo');
  });

  it('ProgressBar росте разом із паролем', async () => {
    const { user } = openPage('/register');
    const field = await screen.findByLabelText('Create a strong password');
    const bar = screen.getByRole('progressbar');

    await user.type(field, 'pass');
    expect(bar).toHaveAttribute('aria-valuetext', 'Too short');

    await user.type(field, 'word');
    expect(bar).toHaveAttribute('aria-valuetext', 'Weak');

    await user.type(field, ' And 42!');
    expect(bar).toHaveAttribute('aria-valuetext', 'Strong');
  });

  it('пароль можна показати', async () => {
    const { user } = openPage('/register');
    const field = await screen.findByLabelText('Create a strong password');
    expect(field).toHaveAttribute('type', 'password');

    await user.click(
      screen.getAllByRole('button', { name: 'Show password' })[0]!,
    );
    expect(field).toHaveAttribute('type', 'text');
  });
});
