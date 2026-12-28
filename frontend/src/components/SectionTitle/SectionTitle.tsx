import type { ReactNode } from 'react';
import css from './SectionTitle.module.css';

interface SectionTitleProps {
  children: ReactNode;
  as?: 'h1' | 'h2';
}

export default function SectionTitle({
  children,
  as: Heading = 'h1',
}: SectionTitleProps) {
  return <Heading className={css.title}>{children}</Heading>;
}
