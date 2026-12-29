import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSavedIds, saveArticle, unsaveArticle } from '../api/saved';
import { useModalStore } from '../stores/modal';
import { useUserStore } from '../stores/user';

/** Чи збережена стаття і як це змінити. */
export function useBookmark(articleId: string) {
  const queryClient = useQueryClient();
  const userId = useUserStore((state) => state.user?.id);
  const openModal = useModalStore((state) => state.openModal);

  // один запит на всі кнопки сторінки
  const idsKey = ['saved', userId, 'ids'];
  const { data: ids } = useQuery({
    queryKey: idsKey,
    queryFn: ({ signal }) => getSavedIds(signal),
    enabled: Boolean(userId),
    staleTime: Infinity,
  });
  const isSaved = ids?.includes(articleId) ?? false;

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      isSaved ? unsaveArticle(articleId) : saveArticle(articleId),
    onSuccess: () => {
      queryClient.setQueryData<string[]>(idsKey, (current = []) =>
        isSaved
          ? current.filter((id) => id !== articleId)
          : [...current, articleId],
      );
      return queryClient.invalidateQueries({
        queryKey: ['saved', userId, 'list'],
      });
    },
  });

  return {
    isSaved,
    isPending,
    toggle: () => (userId ? mutate() : openModal('save-error')),
    // поки не знаємо, чи збережена, натискати рано
    isDisabled: isPending || (Boolean(userId) && !ids),
  };
}
