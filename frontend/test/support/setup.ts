import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import toast from 'react-hot-toast';
import { useModalStore } from '../../src/stores/modal';
import { useRegistrationStore } from '../../src/stores/registration';
import { useUserStore } from '../../src/stores/user';
import { server } from './server';

// цього немає в jsdom
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
URL.createObjectURL = () => 'blob:photo';
URL.revokeObjectURL = () => {};
window.matchMedia = (media) =>
  Object.assign(new EventTarget(), { media, matches: false }) as MediaQueryList;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  toast.remove();
  server.resetHandlers();
  useUserStore.setState({ user: null });
  useModalStore.setState({ modal: null });
  useRegistrationStore.getState().clear();
  localStorage.clear();
});

afterAll(() => server.close());
