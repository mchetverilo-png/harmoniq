import { create } from 'zustand';

type ModalName =
  'logout' | 'save-error' | 'subscribe-error' | 'create-article' | 'profile';

interface ModalState {
  modal: ModalName | null;
  openModal: (modal: ModalName) => void;
  closeModal: () => void;
}

/** Модалки, які відкриваються з різних місць сайту. */
export const useModalStore = create<ModalState>()((set) => ({
  modal: null,
  openModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),
}));
