import type { QueryKey } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { ArticleCard, Page } from '../../api/types';
import { usePages } from '../../hooks/usePages';
import ArticlesList from '../ArticlesList/ArticlesList';
import LoadMore from '../LoadMore/LoadMore';

interface ProfileArticlesProps {
  queryKey: QueryKey;
  load: (page: number, signal: AbortSignal) => Promise<Page<ArticleCard>>;
  /** Що показати замість порожнього списку. */
  empty: ReactNode;
  isEditable?: boolean;
}

/** Статті однієї вкладки профілю. */
export default function ProfileArticles({
  queryKey,
  load,
  empty,
  isEditable,
}: ProfileArticlesProps) {
  const articles = usePages(queryKey, load);

  if (articles.total === 0) return empty;

  return (
    <LoadMore
      count={articles.items.length}
      hasMore={articles.hasNextPage}
      isLoading={articles.isFetchingNextPage}
      onLoad={() => void articles.fetchNextPage()}
    >
      <ArticlesList articles={articles.items} isEditable={isEditable} />
    </LoadMore>
  );
}
