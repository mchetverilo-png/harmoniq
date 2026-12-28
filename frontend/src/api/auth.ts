import { request } from './http';

export const logOut = () => request('/auth/logout', { method: 'POST' });
