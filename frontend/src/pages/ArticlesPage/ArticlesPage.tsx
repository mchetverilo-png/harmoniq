import { useSearchParams } from 'react-router';
import { getArticles } from '../../api/articles';
import ArticlesList from '../../components/ArticlesList/ArticlesList';
import { ButtonLink } from '../../components/Button/Button';
import EmptyList from '../../components/EmptyList/EmptyList';
import Filter from '../../components/Filter/Filter';
import LoadMore from '../../components/LoadMore/LoadMore';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePages } from '../../hooks/usePages';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './ArticlesPage.module.css';

export default function ArticlesPage() {
  usePageTitle('Articles');
  // фільтр в адресі: переживає оновлення сторінки і кнопку "Назад"
  const [params, setParams] = useSearchParams();
  const category = params.get('filter') === 'all' ? 'general' : 'popular';

  const articles = usePages(['articles', 'list', category], (page, signal) =>
    getArticles({ page, category }, signal),
  );

  return (
    <section className="container">
      <SectionTitle>Articles</SectionTitle>
      <div className={css.bar}>
        <p className={css.count} aria-live="polite">
          {articles.total !== undefined &&
            `${articles.total} ${articles.total === 1 ? 'article' : 'articles'}`}
        </p>
        <Filter
          value={category}
          onChange={(value) =>
            setParams(value === 'general' ? { filter: 'all' } : {}, {
              preventScrollReset: true,
            })
          }
        />
      </div>
      {articles.total === 0 && (
        <EmptyList text="Be the first who creates an article">
          <ButtonLink to="/create" variant="outline" size="s">
            Create an article
          </ButtonLink>
        </EmptyList>
      )}
      <LoadMore
        count={articles.items.length}
        hasMore={articles.hasNextPage}
        isLoading={articles.isFetchingNextPage}
        onLoad={() => void articles.fetchNextPage()}
      >
        <ArticlesList articles={articles.items} />
      </LoadMore>
    </section>
  );
}
