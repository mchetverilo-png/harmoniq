import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function ArticlePage() {
  usePageTitle('Article');

  return (
    <section className="container">
      <SectionTitle>Article</SectionTitle>
    </section>
  );
}
