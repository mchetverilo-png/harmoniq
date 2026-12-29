import { request } from './http';

export const getSavedIds = (signal?: AbortSignal) =>
  request<string[]>('/users/me/saved/ids', { signal });

export const saveArticle = (id: string) =>
  request(`/users/me/saved/${id}`, { method: 'POST' });

export const unsaveArticle = (id: string) =>
  request(`/users/me/saved/${id}`, { method: 'DELETE' });
