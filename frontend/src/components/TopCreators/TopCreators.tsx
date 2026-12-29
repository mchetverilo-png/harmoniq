import { useQuery } from '@tanstack/react-query';
import { getAuthors } from '../../api/users';
import AuthorsItem from '../AuthorsItem/AuthorsItem';
import SectionHeader from '../SectionHeader/SectionHeader';
import css from './TopCreators.module.css';

export default function TopCreators() {
  const { data } = useQuery({
    queryKey: ['authors', 'top'],
    queryFn: ({ signal }) => getAuthors({ sort: 'popular', limit: 6 }, signal),
  });

  return (
    <section className="container">
      <SectionHeader
        title="Top Creators"
        link="/creators"
        linkText="Go to all Creators"
      />
      <ul className={css.list}>
        {data?.items.map((author) => (
          <li key={author.id}>
            <AuthorsItem author={author} />
          </li>
        ))}
      </ul>
    </section>
  );
}
