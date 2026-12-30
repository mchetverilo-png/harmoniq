import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { getSaved } from '../../api/saved';
import { getAuthor, getAuthorArticles } from '../../api/users';
import Avatar from '../../components/Avatar/Avatar';
import { ButtonLink } from '../../components/Button/Button';
import EmptyList from '../../components/EmptyList/EmptyList';
import LoadError from '../../components/LoadError/LoadError';
import ProfileArticles from '../../components/ProfileArticles/ProfileArticles';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useUserStore } from '../../stores/user';
import css from './AuthorPage.module.css';

const tabs = [
  { id: 'my', text: 'My Articles', to: '/profile' },
  { id: 'saved', text: 'Saved Articles', to: '/profile?tab=saved' },
];

/** Свій профіль за адресою /profile, чужий за /authors/:id. */
export default function AuthorPage() {
  const userId = useUserStore((state) => state.user?.id);
  const { id = userId ?? '' } = useParams();
  const [params] = useSearchParams();
  const isOwn = id === userId;
  const tab = isOwn && params.get('tab') === 'saved' ? 'saved' : 'my';

  const {
    data: author,
    error,
    refetch,
  } = useQuery({
    queryKey: ['authors', 'one', id],
    queryFn: ({ signal }) => getAuthor(id, signal),
    enabled: Boolean(id),
  });
  usePageTitle(isOwn ? 'My Profile' : author?.name);

  if (!author) {
    return error && <LoadError error={error} onRetry={() => void refetch()} />;
  }

  return (
    <section className="container">
      {isOwn && <SectionTitle>My Profile</SectionTitle>}
      <div className={css.author}>
        <Avatar user={author} className={css.avatar} />
        <div className={css.info}>
          <SectionTitle as={isOwn ? 'h2' : 'h1'} size="s">
            {author.name}
          </SectionTitle>
          <p className={css.count}>
            {author.articlesCount}{' '}
            {author.articlesCount === 1 ? 'article' : 'articles'}
          </p>
        </div>
      </div>

      {isOwn && (
        <nav aria-label="My articles" className={css.tabs}>
          {tabs.map(({ id: tabId, text, to }) => (
            <Link
              key={tabId}
              to={to}
              preventScrollReset
              className={css.tab}
              aria-current={tabId === tab ? 'page' : undefined}
            >
              {text}
            </Link>
          ))}
        </nav>
      )}

      {tab === 'saved' ? (
        <ProfileArticles
          key="saved"
          queryKey={['saved', id, 'list']}
          load={getSaved}
          empty={
            <EmptyList text="Save your first article">
              <ButtonLink to="/articles" variant="outline" size="s">
                Go to articles
              </ButtonLink>
            </EmptyList>
          }
        />
      ) : (
        <ProfileArticles
          key={id}
          isEditable={isOwn}
          queryKey={['articles', 'author', id]}
          load={(page, signal) => getAuthorArticles(id, page, signal)}
          empty={
            isOwn ? (
              <EmptyList text="Write your first article">
                <ButtonLink to="/create" variant="outline" size="s">
                  Create an article
                </ButtonLink>
              </EmptyList>
            ) : (
              <EmptyList text="This author has not published anything yet" />
            )
          }
        />
      )}
    </section>
  );
}
