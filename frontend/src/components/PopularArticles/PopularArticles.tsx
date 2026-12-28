import { useQuery } from '@tanstack/react-query';
import { getArticles } from '../../api/articles';
import ArticlesList from '../ArticlesList/ArticlesList';
import SectionHeader from '../SectionHeader/SectionHeader';
import css from './PopularArticles.module.css';

export default function PopularArticles() {
  const { data } = useQuery({
    queryKey: ['articles', 'home'],
    queryFn: ({ signal }) =>
      getArticles({ category: 'popular', limit: 4 }, signal),
  });

  return (
    <section id="popular" className="container">
      <SectionHeader
        title="Popular Articles"
        link="/articles"
        linkText="Go to all Articles"
      />
      {data && <ArticlesList articles={data.items} className={css.list} />}
    </section>
  );
}
