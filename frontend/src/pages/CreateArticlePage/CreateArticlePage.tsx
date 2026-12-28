import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function CreateArticlePage() {
  usePageTitle('Create an article');

  return (
    <section className="container">
      <SectionTitle>Create an article</SectionTitle>
    </section>
  );
}
