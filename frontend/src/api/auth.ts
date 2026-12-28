import type { RegisterValues } from '../stores/registration';
import type { User } from '../stores/user';
import { request } from './http';

export const logOut = () => request('/auth/logout', { method: 'POST' });

export function register(values: RegisterValues, avatar: File) {
  const body = new FormData();
  for (const [name, value] of Object.entries(values)) body.append(name, value);
  body.append('avatar', avatar);
  return request<User>('/auth/register', { method: 'POST', body });
}
