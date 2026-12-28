import { create } from 'zustand';

export interface RegisterValues {
  name: string;
  email: string;
  password: string;
}

interface RegistrationState {
  values: RegisterValues | null;
  /** Що не сподобалось серверу, щоб показати біля полів. */
  errors: Partial<RegisterValues>;
  save: (values: RegisterValues) => void;
  reject: (errors: Partial<RegisterValues>) => void;
  clear: () => void;
}

// тут є пароль, тому лише в пам'яті: після оновлення сторінки все зникає
export const useRegistrationStore = create<RegistrationState>()((set) => ({
  values: null,
  errors: {},
  save: (values) => set({ values, errors: {} }),
  reject: (errors) => set({ errors }),
  clear: () => set({ values: null, errors: {} }),
}));
