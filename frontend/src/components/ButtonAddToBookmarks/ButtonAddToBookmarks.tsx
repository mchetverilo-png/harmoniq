import { useBookmark } from '../../hooks/useBookmark';
import { Button } from '../Button/Button';
import Icon from '../Icon/Icon';
import css from './ButtonAddToBookmarks.module.css';

interface ButtonAddToBookmarksProps {
  articleId: string;
  /** wide - кнопка з текстом на сторінці статті */
  look?: 'round' | 'wide';
}

export default function ButtonAddToBookmarks({
  articleId,
  look = 'round',
}: ButtonAddToBookmarksProps) {
  const { isSaved, isPending, isDisabled, toggle } = useBookmark(articleId);
  const icon = isPending ? (
    <span className={css.spinner} />
  ) : (
    <Icon name="bookmark" />
  );
  const state = { 'aria-busy': isPending, disabled: isDisabled };

  if (look === 'wide') {
    return (
      <Button size="l" className={css.wide} onClick={toggle} {...state}>
        {isSaved ? 'Remove from saved' : 'Save'}
        {icon}
      </Button>
    );
  }

  return (
    <button
      type="button"
      className={`${css.round} ${isSaved ? css.saved : ''}`}
      aria-label="Save article"
      aria-pressed={isSaved}
      onClick={toggle}
      {...state}
    >
      {icon}
    </button>
  );
}
