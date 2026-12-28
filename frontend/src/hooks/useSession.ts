import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { ApiError } from '../api/http';
import { getCurrentUser } from '../api/users';
import type { User } from '../stores/user';
import { useUserStore } from '../stores/user';

const sessionKey = ['session'];

/** Раз за запуск питає сервер, хто зараз у акаунті. */
export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    staleTime: Infinity,
    queryFn: async ({ signal }) => {
      const { setUser, clearUser } = useUserStore.getState();
      try {
        setUser(await getCurrentUser(signal));
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        clearUser();
      }
      return true;
    },
  });
}

/** Запам'ятовує користувача після входу або реєстрації. */
export function useSignIn() {
  const queryClient = useQueryClient();
  const setUser = useUserStore((state) => state.setUser);

  return useCallback(
    async (user: User) => {
      // щоб повільна стартова перевірка не розлогінила щойно ввійшовшого
      await queryClient.cancelQueries({ queryKey: sessionKey });
      setUser(user);
    },
    [queryClient, setUser],
  );
}
