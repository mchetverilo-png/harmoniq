import type { ReactNode } from 'react';
import css from './SectionTitle.module.css';

interface SectionTitleProps {
  children: ReactNode;
  as?: 'h1' | 'h2';
  /** s - заголовок усередині картки, на великому екрані не росте */
  size?: 's' | 'l';
}

export default function SectionTitle({
  children,
  as: Heading = 'h1',
  size = 'l',
}: SectionTitleProps) {
  return <Heading className={`${css.title} ${css[size]}`}>{children}</Heading>;
}
