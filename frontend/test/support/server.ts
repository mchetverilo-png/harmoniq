import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const anna = { id: 'anna', name: 'Anna', avatarUrl: null };

export const apiError = (
  statusCode: number,
  message: string,
  errors?: Record<string, string>,
) => HttpResponse.json({ statusCode, message, errors }, { status: statusCode });

/** Відповіді за замовчуванням: гість на порожньому сайті. */
export const server = setupServer(
  http.get('/api/users/me', () => apiError(401, 'Log in first')),
);

/** Сервер впізнає Анну, а сайт пам'ятає її з минулого разу. */
export function signedIn() {
  server.use(
    http.get('/api/users/me', () =>
      HttpResponse.json({ ...anna, email: 'anna@example.com' }),
    ),
  );
}

/**
 * Повертає функцію, яка дістає останню відправлену форму. Сам msw її
 * прочитати не може: FormData з jsdom для Node.js чужа.
 */
export function watchForm() {
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  return () => fetchSpy.mock.lastCall?.[1]?.body as FormData;
}
