import { useParams } from 'react-router';
import ArticleForm from '../../components/ArticleForm/ArticleForm';
import LoadError from '../../components/LoadError/LoadError';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { useArticle } from '../../hooks/useArticle';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useUserStore } from '../../stores/user';
import css from '../CreateArticlePage/CreateArticlePage.module.css';
import NotFoundPage from '../NotFoundPage/NotFoundPage';

export default function EditArticlePage() {
  usePageTitle('Edit the article');
  const { id = '' } = useParams();
  const userId = useUserStore((state) => state.user?.id);
  const { data: article, error, refetch } = useArticle(id);

  if (!article) {
    return error && <LoadError error={error} onRetry={() => void refetch()} />;
  }
  // чужу статтю змінити не дасть і сервер
  if (article.author.id !== userId) return <NotFoundPage />;

  return (
    <section className={`container ${css.page}`}>
      <SectionTitle>Edit the article</SectionTitle>
      <ArticleForm key={id} article={article} />
    </section>
  );
}
