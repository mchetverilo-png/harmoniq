import type { QueryKey } from '@tanstack/react-query';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import type { Page } from '../api/types';

/** Список, який довантажується сторінками. */
export function usePages<T extends { id: string }>(
  queryKey: QueryKey,
  load: (page: number, signal: AbortSignal) => Promise<Page<T>>,
) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => load(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ page, limit, total }) =>
      page * limit < total ? page + 1 : undefined,
    placeholderData: keepPreviousData,
  });

  // якщо між запитами з'явився новий запис, сторінки можуть повторити старий
  const items = [
    ...new Map(
      query.data?.pages.flatMap((page) =>
        page.items.map((item) => [item.id, item] as const),
      ),
    ).values(),
  ];

  return { ...query, items, total: query.data?.pages.at(-1)?.total };
}
