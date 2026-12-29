import type { ReactNode } from 'react';
import { Link } from 'react-router';
import Icon from '../Icon/Icon';
import SectionTitle from '../SectionTitle/SectionTitle';
import css from './AuthCard.module.css';

interface AuthCardProps {
  title: string;
  text?: string;
  /** Куди веде хрестик. Без адреси його немає. */
  closeTo?: string;
  children: ReactNode;
}

/** Картка по центру сторінки: вхід, реєстрація, фото. */
export default function AuthCard({
  title,
  text,
  closeTo,
  children,
}: AuthCardProps) {
  return (
    <section className={`container ${css.page}`}>
      <div className={css.card}>
        {closeTo && (
          <Link to={closeTo} className={css.close} aria-label="Close">
            <Icon name="close" />
          </Link>
        )}
        <SectionTitle size="s">{title}</SectionTitle>
        {text && <p className={css.text}>{text}</p>}
        {children}
      </div>
    </section>
  );
}
