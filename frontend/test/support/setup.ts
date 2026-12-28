import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import toast from 'react-hot-toast';
import { useUserStore } from '../../src/stores/user';
import { server } from './server';

// цього немає в jsdom
window.scrollTo = () => {};
window.matchMedia = (media) =>
  Object.assign(new EventTarget(), { media, matches: false }) as MediaQueryList;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  toast.remove();
  server.resetHandlers();
  useUserStore.setState({ user: null });
  localStorage.clear();
});

afterAll(() => server.close());
