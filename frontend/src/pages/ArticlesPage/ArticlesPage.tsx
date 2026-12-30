import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import type { Category } from '../../api/articles';
import { getArticles } from '../../api/articles';
import ArticlesList from '../../components/ArticlesList/ArticlesList';
import { ButtonLink } from '../../components/Button/Button';
import EmptyList from '../../components/EmptyList/EmptyList';
import Filter from '../../components/Filter/Filter';
import LoadError from '../../components/LoadError/LoadError';
import Pagination from '../../components/Pagination/Pagination';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './ArticlesPage.module.css';

/** Фільтр і сторінка живуть в адресі, а те, що стоїть спершу, не пишемо. */
function linkTo(category: Category, page = 1) {
  const params = new URLSearchParams();
  if (category === 'general') params.set('filter', 'all');
  if (page > 1) params.set('page', String(page));
  return `/articles${params.size > 0 ? `?${params.toString()}` : ''}`;
}

/** Номер з адреси. Замість нісенітниці перша сторінка. */
function readPage(value: string | null) {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 100_000 ? page : 1;
}

export default function ArticlesPage() {
  usePageTitle('Articles');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const category = params.get('filter') === 'all' ? 'general' : 'popular';
  const page = readPage(params.get('page'));

  const { data, error, isPlaceholderData, refetch } = useQuery({
    queryKey: ['articles', 'list', category, page],
    queryFn: ({ signal }) => getArticles({ page, category }, signal),
    // поки вантажиться наступна сторінка, видно попередню
    placeholderData: keepPreviousData,
  });
  if (error && !data) {
    return <LoadError error={error} onRetry={() => void refetch()} />;
  }
  const pages = data && Math.ceil(data.total / data.limit);

  // наприклад, статтю з останньої сторінки видалили
  if (pages && page > pages && !isPlaceholderData) {
    return <Navigate to={linkTo(category, pages)} replace />;
  }

  return (
    <section className="container">
      <SectionTitle>Articles</SectionTitle>
      <div className={css.bar}>
        <p className={css.count} aria-live="polite">
          {data && `${data.total} ${data.total === 1 ? 'article' : 'articles'}`}
        </p>
        <Filter
          value={category}
          onChange={(value) =>
            void navigate(linkTo(value), { preventScrollReset: true })
          }
        />
      </div>
      {data?.total === 0 && (
        <EmptyList text="Be the first who creates an article">
          <ButtonLink to="/create" variant="outline" size="s">
            Create an article
          </ButtonLink>
        </EmptyList>
      )}
      {data && <ArticlesList articles={data.items} />}
      {pages !== undefined && (
        <Pagination
          page={page}
          pages={pages}
          linkTo={(n) => linkTo(category, n)}
        />
      )}
    </section>
  );
}
