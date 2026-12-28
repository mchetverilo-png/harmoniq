import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useUserStore } from '../stores/user';
import { ApiError } from './http';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Показувати загальний Loader, поки йде запит. */
      loader?: boolean;
    };
  }
}

export function showError(error: Error) {
  const { user, clearUser } = useUserStore.getState();
  let message = error.message;
  if (user && error instanceof ApiError && error.status === 401) {
    clearUser();
    message = 'Your session has ended. Please log in again';
  }
  // однаковий id не дає показати те саме повідомлення кілька разів
  toast.error(message, { id: message });
}

const MAX_RETRIES = 1;

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        // про 404 розкаже сама сторінка
        if (!(error instanceof ApiError) || error.status !== 404) {
          showError(error);
        }
      },
    }),
    mutationCache: new MutationCache({ onError: showError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // 4xx повторювати немає сенсу, відповідь буде та сама
        retry: (count, error) =>
          count < MAX_RETRIES &&
          !(
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500
          ),
      },
    },
  });
}
