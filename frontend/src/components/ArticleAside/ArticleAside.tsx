import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { getRecommended } from '../../api/articles';
import type { Article } from '../../api/types';
import ButtonAddToBookmarks from '../ButtonAddToBookmarks/ButtonAddToBookmarks';
import Icon from '../Icon/Icon';
import css from './ArticleAside.module.css';

/** 2025-05-06 -> 06.05.2025 */
const formatDate = (date: string) => date.split('-').reverse().join('.');

export default function ArticleAside({ article }: { article: Article }) {
  const { id, author, publishedOn } = article;
  const { data: recommended = [] } = useQuery({
    queryKey: ['articles', 'recommended', id],
    queryFn: ({ signal }) => getRecommended(id, signal),
    // добірка випадкова, хай не змінюється перед очима
    staleTime: Infinity,
  });

  return (
    <aside className={css.aside}>
      <div className={css.card}>
        <p>
          <b>Author:</b>{' '}
          <Link to={`/authors/${author.id}`} className={css.author}>
            {author.name}
          </Link>
        </p>
        <p>
          <b>Publication date:</b>{' '}
          <time dateTime={publishedOn}>{formatDate(publishedOn)}</time>
        </p>
        {recommended.length > 0 && (
          <>
            <h2 id="recommended" className={css.title}>
              You can also interested
            </h2>
            <ul aria-labelledby="recommended" className={css.list}>
              {recommended.map((item) => (
                <li key={item.id}>
                  <Link to={`/articles/${item.id}`} className={css.item}>
                    <span className={css.itemText}>
                      <span className={css.itemTitle}>{item.title}</span>
                      <span>{item.author.name}</span>
                    </span>
                    <span className={css.arrow}>
                      <Icon name="arrowUpRight" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <ButtonAddToBookmarks articleId={id} look="wide" />
    </aside>
  );
}
