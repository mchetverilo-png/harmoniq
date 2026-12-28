import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function HomePage() {
  usePageTitle('Home');

  return (
    <section className="container">
      <SectionTitle>Home</SectionTitle>
    </section>
  );
}
