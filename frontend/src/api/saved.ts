import { request } from './http';
import type { ArticleCard, Page } from './types';

export const getSaved = (page: number, signal?: AbortSignal) =>
  request<Page<ArticleCard>>(`/users/me/saved?page=${page}&limit=12`, {
    signal,
  });

export const getSavedIds = (signal?: AbortSignal) =>
  request<string[]>('/users/me/saved/ids', { signal });

export const saveArticle = (id: string) =>
  request(`/users/me/saved/${id}`, { method: 'POST' });

export const unsaveArticle = (id: string) =>
  request(`/users/me/saved/${id}`, { method: 'DELETE' });
