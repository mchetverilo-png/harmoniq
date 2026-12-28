import type { Author } from '../../api/types';
import AuthorsItem from '../AuthorsItem/AuthorsItem';
import css from './AuthorsList.module.css';

export default function AuthorsList({ authors }: { authors: Author[] }) {
  return (
    <ul className={css.list}>
      {authors.map((author) => (
        <li key={author.id}>
          <AuthorsItem author={author} />
        </li>
      ))}
    </ul>
  );
}
