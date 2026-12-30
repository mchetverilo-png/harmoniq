import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '../../src/api/queryClient';
import Providers from '../../src/Providers';
import { routes } from '../../src/routes';

/** Відкриває застосунок на потрібній адресі. */
export function openPage(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = createQueryClient();
  // у тестах не чекаємо на повторний запит
  queryClient.setDefaultOptions({ queries: { retry: false } });

  render(
    <Providers queryClient={queryClient}>
      <RouterProvider router={router} />
    </Providers>,
  );

  return {
    user: userEvent.setup(),
    path: () => router.state.location.pathname,
    search: () => router.state.location.search,
  };
}
