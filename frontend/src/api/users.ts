import type { User } from '../stores/user';
import { request } from './http';

export const getCurrentUser = (signal?: AbortSignal) =>
  request<User>('/users/me', { signal });
