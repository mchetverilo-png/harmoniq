import type { ArticleCard } from '../../api/types';
import ArticlesItem from '../ArticlesItem/ArticlesItem';
import css from './ArticlesList.module.css';

interface ArticlesListProps {
  articles: ArticleCard[];
  className?: string;
  isEditable?: boolean;
}

export default function ArticlesList({
  articles,
  className = '',
  isEditable,
}: ArticlesListProps) {
  return (
    <ul className={`${css.list} ${className}`}>
      {articles.map((article) => (
        <li key={article.id}>
          <ArticlesItem article={article} isEditable={isEditable} />
        </li>
      ))}
    </ul>
  );
}
