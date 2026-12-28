import type { ReactNode } from 'react';
import css from './Modal.module.css';

/** Дві кнопки внизу модалки: на телефоні одна під одною. */
export default function ModalActions({ children }: { children: ReactNode }) {
  return <div className={css.actions}>{children}</div>;
}
