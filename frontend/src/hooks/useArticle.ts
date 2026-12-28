import { useQuery } from '@tanstack/react-query';
import { getArticle } from '../api/articles';

export const useArticle = (id: string) =>
  useQuery({
    queryKey: ['articles', 'one', id],
    queryFn: ({ signal }) => getArticle(id, signal),
  });
