import type { ArticleValues } from '../schemas';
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

/** Без id створює статтю, з id змінює наявну. */
export function sendArticle(
  values: ArticleValues,
  photo: File | null,
  id?: string,
) {
  const body = new FormData();
  for (const [name, value] of Object.entries(values)) body.append(name, value);
  if (photo) body.append('photo', photo);

  return id
    ? request<Article>(`/articles/${id}`, { method: 'PATCH', body })
    : request<Article>('/articles', { method: 'POST', body });
}
