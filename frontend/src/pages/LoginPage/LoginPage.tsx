import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function LoginPage() {
  usePageTitle('Login');

  return (
    <section className="container">
      <SectionTitle>Login</SectionTitle>
    </section>
  );
}
