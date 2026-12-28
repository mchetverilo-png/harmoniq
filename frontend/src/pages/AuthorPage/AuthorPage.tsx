import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function AuthorPage() {
  usePageTitle('Author');

  return (
    <section className="container">
      <SectionTitle>Author</SectionTitle>
    </section>
  );
}
