import { request } from './http';
import type { Author, Page } from './types';

const url = '/users/me/subscriptions';

export const getSubscriptions = (page: number, signal?: AbortSignal) =>
  request<Page<Author>>(`${url}?page=${page}&limit=12`, { signal });

export const getSubscriptionIds = (signal?: AbortSignal) =>
  request<string[]>(`${url}/ids`, { signal });

export const subscribe = (authorId: string) =>
  request(`${url}/${authorId}`, { method: 'POST' });

export const unsubscribe = (authorId: string) =>
  request(`${url}/${authorId}`, { method: 'DELETE' });
