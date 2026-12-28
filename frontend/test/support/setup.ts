import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { useUserStore } from '../../src/stores/user';

// jsdom не вміє прокручувати сторінку
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  useUserStore.setState({ user: null });
  localStorage.clear();
});
