import { useParams } from 'react-router';
import ArticleAside from '../../components/ArticleAside/ArticleAside';
import LoadError from '../../components/LoadError/LoadError';
import RichText from '../../components/RichText/RichText';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { useArticle } from '../../hooks/useArticle';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './ArticlePage.module.css';

export default function ArticlePage() {
  const { id = '' } = useParams();
  const { data: article, error, refetch } = useArticle(id);
  usePageTitle(article?.title);

  if (!article) {
    return error && <LoadError error={error} onRetry={() => void refetch()} />;
  }

  return (
    <article className="container">
      <SectionTitle>{article.title}</SectionTitle>
      <img src={article.photoUrl} alt="" className={css.photo} />
      <div className={css.columns}>
        <RichText html={article.text} />
        <ArticleAside article={article} />
      </div>
    </article>
  );
}
