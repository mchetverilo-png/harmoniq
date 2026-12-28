import type { ArticleCard } from '../../api/types';
import { ButtonLink } from '../Button/Button';
import ButtonAddToBookmarks from '../ButtonAddToBookmarks/ButtonAddToBookmarks';
import css from './ArticlesItem.module.css';

export default function ArticlesItem({ article }: { article: ArticleCard }) {
  const { id, title, excerpt, photoUrl, author } = article;

  return (
    <article className={css.card}>
      <img src={photoUrl} alt={title} loading="lazy" className={css.photo} />
      <div className={css.info}>
        <p className={css.author}>{author.name}</p>
        <h3 className={css.title}>{title}</h3>
        <p className={css.excerpt}>{excerpt}</p>
      </div>
      <div className={css.actions}>
        <ButtonLink
          to={`/articles/${id}`}
          variant="outline"
          size="s"
          className={css.more}
          aria-label={`Learn more: ${title}`}
        >
          Learn more
        </ButtonLink>
        <ButtonAddToBookmarks articleId={id} />
      </div>
    </article>
  );
}
