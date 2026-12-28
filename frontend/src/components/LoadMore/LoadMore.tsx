import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { Button } from '../Button/Button';
import css from './LoadMore.module.css';

interface LoadMoreProps {
  /** Скільки записів уже показано. */
  count: number;
  hasMore: boolean;
  isLoading: boolean;
  onLoad: () => void;
  /** Сам список. Його прямі діти - записи. */
  children: ReactNode;
}

/** Список із кнопкою, яка довантажує наступну порцію. */
export default function LoadMore({
  count,
  hasMore,
  isLoading,
  onLoad,
  children,
}: LoadMoreProps) {
  const box = useRef<HTMLDivElement>(null);
  /** Номер першого запису нової порції, поки на неї чекаємо. */
  const firstNew = useRef<number | null>(null);

  useEffect(() => {
    if (firstNew.current === null || count <= firstNew.current) return;
    const item = box.current?.querySelectorAll('ul > li')[firstNew.current];
    item?.scrollIntoView({ block: 'start' });
    item?.querySelector('a')?.focus({ preventScroll: true });
    firstNew.current = null;
  }, [count]);

  return (
    <div ref={box}>
      {children}
      {hasMore && (
        <Button
          size="l"
          className={css.button}
          disabled={isLoading}
          onClick={() => {
            firstNew.current = count;
            onLoad();
          }}
        >
          {isLoading ? 'Loading...' : 'Load More'}
        </Button>
      )}
    </div>
  );
}
