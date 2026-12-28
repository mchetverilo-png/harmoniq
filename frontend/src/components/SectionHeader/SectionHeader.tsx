import { Link } from 'react-router';
import Icon from '../Icon/Icon';
import SectionTitle from '../SectionTitle/SectionTitle';
import css from './SectionHeader.module.css';

interface SectionHeaderProps {
  title: string;
  link: string;
  linkText: string;
}

/** Заголовок секції головної сторінки з посиланням праворуч. */
export default function SectionHeader({
  title,
  link,
  linkText,
}: SectionHeaderProps) {
  return (
    <div className={css.header}>
      <SectionTitle as="h2">{title}</SectionTitle>
      <Link to={link} className={css.link}>
        {linkText}
        <Icon name="arrowUpRight" />
      </Link>
    </div>
  );
}
