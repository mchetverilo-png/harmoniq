import { request } from './http';
import type { ArticleCard, Page } from './types';

export type Category = 'popular' | 'general';

interface ArticlesQuery {
  page?: number;
  limit?: number;
  category?: Category;
}

export const getArticles = (
  { page = 1, limit = 12, category = 'general' }: ArticlesQuery,
  signal?: AbortSignal,
) =>
  request<Page<ArticleCard>>(
    `/articles?page=${page}&limit=${limit}&category=${category}`,
    { signal },
  );
