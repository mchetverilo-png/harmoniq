import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../../src/routes';

/** Відкриває застосунок на потрібній адресі. */
export function openPage(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);

  return {
    user: userEvent.setup(),
    path: () => router.state.location.pathname,
  };
}
