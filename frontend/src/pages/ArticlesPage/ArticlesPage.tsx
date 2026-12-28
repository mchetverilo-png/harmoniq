import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function ArticlesPage() {
  usePageTitle('Articles');

  return (
    <section className="container">
      <SectionTitle>Articles</SectionTitle>
    </section>
  );
}
