import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { getArticle } from '../../api/articles';
import ArticleAside from '../../components/ArticleAside/ArticleAside';
import LoadError from '../../components/LoadError/LoadError';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './ArticlePage.module.css';

export default function ArticlePage() {
  const { id = '' } = useParams();
  const {
    data: article,
    error,
    refetch,
  } = useQuery({
    queryKey: ['articles', 'one', id],
    queryFn: ({ signal }) => getArticle(id, signal),
  });
  usePageTitle(article?.title);

  if (!article) {
    return error && <LoadError error={error} onRetry={() => void refetch()} />;
  }

  return (
    <article className="container">
      <SectionTitle>{article.title}</SectionTitle>
      <img src={article.photoUrl} alt="" className={css.photo} />
      <div className={css.columns}>
        <p className={css.text}>{article.text}</p>
        <ArticleAside article={article} />
      </div>
    </article>
  );
}
