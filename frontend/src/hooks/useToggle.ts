import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useModalStore } from '../stores/modal';
import { useUserStore } from '../stores/user';

interface ToggleApi {
  /** Перша частина ключів запитів: [name, userId, ...]. */
  name: 'saved' | 'subscriptions';
  getIds: (signal: AbortSignal) => Promise<string[]>;
  add: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Що показати гостю. */
  guestModal: 'save-error' | 'subscribe-error';
}

/** Чи є запис у списку користувача (закладки, підписки) і як це змінити. */
export function useToggle(
  id: string,
  { name, getIds, add, remove, guestModal }: ToggleApi,
) {
  const queryClient = useQueryClient();
  const userId = useUserStore((state) => state.user?.id);
  const openModal = useModalStore((state) => state.openModal);

  // один запит на всі кнопки сторінки
  const idsKey = [name, userId, 'ids'];
  const { data: ids } = useQuery({
    queryKey: idsKey,
    queryFn: ({ signal }) => getIds(signal),
    enabled: Boolean(userId),
    staleTime: Infinity,
  });
  const isOn = ids?.includes(id) ?? false;

  const { mutate, isPending } = useMutation({
    mutationFn: () => (isOn ? remove(id) : add(id)),
    onSuccess: () => {
      queryClient.setQueryData<string[]>(idsKey, (current = []) =>
        isOn ? current.filter((other) => other !== id) : [...current, id],
      );
      return queryClient.invalidateQueries({
        queryKey: [name, userId, 'list'],
      });
    },
  });

  return {
    isOn,
    isPending,
    toggle: () => (userId ? mutate() : openModal(guestModal)),
    // поки не знаємо, чи є запис у списку, натискати рано
    isDisabled: isPending || (Boolean(userId) && !ids),
  };
}
