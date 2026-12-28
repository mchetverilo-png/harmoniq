import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function RegisterPage() {
  usePageTitle('Register');

  return (
    <section className="container">
      <SectionTitle>Register</SectionTitle>
    </section>
  );
}
