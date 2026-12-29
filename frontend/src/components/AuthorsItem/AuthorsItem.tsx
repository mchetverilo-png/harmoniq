import { Link } from 'react-router';
import type { PublicUser } from '../../api/types';
import Avatar from '../Avatar/Avatar';
import css from './AuthorsItem.module.css';

export default function AuthorsItem({ author }: { author: PublicUser }) {
  return (
    <Link to={`/authors/${author.id}`} className={css.author}>
      <Avatar user={author} className={css.photo} />
      <span className={css.name}>{author.name}</span>
    </Link>
  );
}
