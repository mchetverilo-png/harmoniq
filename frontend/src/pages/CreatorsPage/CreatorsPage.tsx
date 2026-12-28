import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function CreatorsPage() {
  usePageTitle('Authors');

  return (
    <section className="container">
      <SectionTitle>Authors</SectionTitle>
    </section>
  );
}
