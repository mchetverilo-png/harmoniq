import { getAuthors } from '../../api/users';
import AuthorsList from '../../components/AuthorsList/AuthorsList';
import { ButtonLink } from '../../components/Button/Button';
import EmptyList from '../../components/EmptyList/EmptyList';
import LoadMore from '../../components/LoadMore/LoadMore';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePages } from '../../hooks/usePages';
import { usePageTitle } from '../../hooks/usePageTitle';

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
        <AuthorsList authors={authors.items} />
      </LoadMore>
    </section>
  );
}
