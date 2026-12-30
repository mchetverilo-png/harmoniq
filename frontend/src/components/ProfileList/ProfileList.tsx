import type { QueryKey } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { Page } from '../../api/types';
import { usePages } from '../../hooks/usePages';
import LoadMore from '../LoadMore/LoadMore';

interface ProfileListProps<T> {
  queryKey: QueryKey;
  load: (page: number, signal: AbortSignal) => Promise<Page<T>>;
  /** Що показати замість порожнього списку. */
  empty: ReactNode;
  children: (items: T[]) => ReactNode;
}

/** Список однієї вкладки профілю. */
export default function ProfileList<T extends { id: string }>({
  queryKey,
  load,
  empty,
  children,
}: ProfileListProps<T>) {
  const list = usePages(queryKey, load);

  if (list.total === 0) return empty;

  return (
    <LoadMore
      count={list.items.length}
      hasMore={list.hasNextPage}
      isLoading={list.isFetchingNextPage}
      onLoad={() => void list.fetchNextPage()}
    >
      {children(list.items)}
    </LoadMore>
  );
}
