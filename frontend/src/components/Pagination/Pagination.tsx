import type { ReactNode } from 'react';
import { Link } from 'react-router';
import Icon from '../Icon/Icon';
import css from './Pagination.module.css';

interface PaginationProps {
  page: number;
  pages: number;
  /** Адреса сторінки з таким номером. */
  linkTo: (page: number) => string;
}

/** Перша, остання і сусідні сторінки, між ними null замість пропущених. */
function visiblePages(page: number, pages: number) {
  const numbers = [1, page - 1, page, page + 1, pages].filter(
    (n) => n >= 1 && n <= pages,
  );
  return [...new Set(numbers)].flatMap((n, index, all) => {
    const gap = n - (all[index - 1] ?? 0);
    // пропущена лише одна сторінка: простіше показати її, ніж крапки
    if (gap === 2) return [n - 1, n];
    return gap > 2 ? [null, n] : [n];
  });
}

export default function Pagination({ page, pages, linkTo }: PaginationProps) {
  if (pages <= 1) return null;

  const arrow = (to: number, label: string, icon: ReactNode) =>
    to >= 1 && to <= pages ? (
      <Link to={linkTo(to)} className={css.item} aria-label={label}>
        {icon}
      </Link>
    ) : (
      <span className={`${css.item} ${css.disabled}`}>{icon}</span>
    );

  return (
    <nav aria-label="Pages" className={css.pagination}>
      {arrow(page - 1, 'Previous page', <Icon name="chevronLeft" />)}
      {visiblePages(page, pages).map((n, index) =>
        n === null ? (
          <span key={`gap-${index}`} className={css.gap}>
            ...
          </span>
        ) : (
          <Link
            key={n}
            to={linkTo(n)}
            className={css.item}
            aria-label={`Page ${n}`}
            aria-current={n === page ? 'page' : undefined}
          >
            {n}
          </Link>
        ),
      )}
      {arrow(page + 1, 'Next page', <Icon name="chevronRight" />)}
    </nav>
  );
}
