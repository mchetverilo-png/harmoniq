import { request } from './http';
import type { Article, ArticleCard, Page } from './types';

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

export const getArticle = (id: string, signal?: AbortSignal) =>
  request<Article>(`/articles/${id}`, { signal });

export const getRecommended = (id: string, signal?: AbortSignal) =>
  request<ArticleCard[]>(`/articles/${id}/recommended`, { signal });
