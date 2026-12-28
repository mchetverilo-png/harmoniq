import type { ReactNode } from 'react';
import Icon from '../Icon/Icon';
import css from './EmptyList.module.css';

interface EmptyListProps {
  text: string;
  /** Кнопка, що робити далі. */
  children?: ReactNode;
}

export default function EmptyList({ text, children }: EmptyListProps) {
  return (
    <div className={css.card}>
      <Icon name="alert" size={48} />
      <h2 className={css.title}>Nothing found.</h2>
      <p>{text}</p>
      {children && <div className={css.action}>{children}</div>}
    </div>
  );
}
