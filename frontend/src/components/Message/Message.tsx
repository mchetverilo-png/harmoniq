import type { ReactNode } from 'react';
import css from './Message.module.css';

interface MessageProps {
  title: string;
  text: string;
  children?: ReactNode;
}

/** Сторінка на один заголовок: 404 або помилка. */
export default function Message({ title, text, children }: MessageProps) {
  return (
    <section className={`container ${css.message}`}>
      <h1 className={css.title}>{title}</h1>
      <p>{text}</p>
      {children}
    </section>
  );
}
