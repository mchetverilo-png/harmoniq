import type { User } from '../stores/user';
import { request } from './http';
import type { Author, Page } from './types';

export const getCurrentUser = (signal?: AbortSignal) =>
  request<User>('/users/me', { signal });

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
