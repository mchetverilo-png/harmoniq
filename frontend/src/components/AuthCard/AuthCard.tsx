import type { ReactNode } from 'react';
import SectionTitle from '../SectionTitle/SectionTitle';
import css from './AuthCard.module.css';

interface AuthCardProps {
  title: string;
  text?: string;
  children: ReactNode;
}

/** Картка по центру сторінки: вхід, реєстрація, фото. */
export default function AuthCard({ title, text, children }: AuthCardProps) {
  return (
    <section className="container">
      <div className={css.card}>
        <SectionTitle size="s">{title}</SectionTitle>
        {text && <p className={css.text}>{text}</p>}
        {children}
      </div>
    </section>
  );
}
