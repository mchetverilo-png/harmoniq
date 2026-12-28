import { useIsFetching, useIsMutating } from '@tanstack/react-query';
import css from './Loader.module.css';

export function Spinner() {
  return (
    <output className={css.overlay}>
      <span className={css.spinner} />
      <span className="visually-hidden">Loading</span>
    </output>
  );
}

/** Один на весь застосунок: видно, поки щось завантажується вперше. */
export default function Loader() {
  const loading = useIsFetching({
    predicate: ({ state }) => state.status === 'pending',
  });
  const sending = useIsMutating({
    predicate: ({ meta }) => Boolean(meta?.loader),
  });

  return loading + sending > 0 ? <Spinner /> : null;
}
