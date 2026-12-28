import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  avatarUrl: string | null;
}

interface UserState {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
}

// тут лише те, що видно в шапці. Токен лежить у httpOnly cookie
export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: ({ id, name, avatarUrl }) =>
        set({ user: { id, name, avatarUrl } }),
      clearUser: () => set({ user: null }),
    }),
    { name: 'harmoniq-user' },
  ),
);
