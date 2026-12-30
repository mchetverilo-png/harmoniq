import { getAuthors } from '../../api/users';
import AuthorsItem from '../../components/AuthorsItem/AuthorsItem';
import { ButtonLink } from '../../components/Button/Button';
import EmptyList from '../../components/EmptyList/EmptyList';
import LoadMore from '../../components/LoadMore/LoadMore';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePages } from '../../hooks/usePages';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './CreatorsPage.module.css';

export default function CreatorsPage() {
  usePageTitle('Authors');
  const authors = usePages(['authors', 'list'], (page, signal) =>
    getAuthors({ page, limit: 20 }, signal),
  );

  return (
    <section className="container">
      <SectionTitle>Authors</SectionTitle>
      {authors.total === 0 && (
        <EmptyList text="Be the first who creates an article">
          <ButtonLink to="/create" variant="outline" size="s">
            Create an article
          </ButtonLink>
        </EmptyList>
      )}
      <LoadMore
        count={authors.items.length}
        hasMore={authors.hasNextPage}
        isLoading={authors.isFetchingNextPage}
        onLoad={() => void authors.fetchNextPage()}
      >
        <ul className={css.list}>
          {authors.items.map((author) => (
            <li key={author.id}>
              <AuthorsItem author={author} />
            </li>
          ))}
        </ul>
      </LoadMore>
    </section>
  );
}
