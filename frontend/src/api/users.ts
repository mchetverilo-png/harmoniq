import type { User } from '../stores/user';
import { request } from './http';
import type { ArticleCard, Author, Page } from './types';

export const getCurrentUser = (signal?: AbortSignal) =>
  request<User>('/users/me', { signal });

export function updateProfile(name: string, avatar: File | null) {
  const body = new FormData();
  body.append('name', name);
  if (avatar) body.append('avatar', avatar);
  return request<User>('/users/me', { method: 'PATCH', body });
}

interface AuthorsQuery {
  page?: number;
  limit?: number;
  sort?: 'name' | 'popular';
}

export const getAuthors = (
  { page = 1, limit = 20, sort = 'name' }: AuthorsQuery,
  signal?: AbortSignal,
) =>
  request<Page<Author>>(`/users?page=${page}&limit=${limit}&sort=${sort}`, {
    signal,
  });

export const getAuthor = (id: string, signal?: AbortSignal) =>
  request<Author>(`/users/${id}`, { signal });

export const getAuthorArticles = (
  id: string,
  page: number,
  signal?: AbortSignal,
) =>
  request<Page<ArticleCard>>(`/users/${id}/articles?page=${page}&limit=12`, {
    signal,
  });
