import { Link } from 'react-router';
import AuthCard from '../../components/AuthCard/AuthCard';
import css from '../../components/AuthCard/AuthForm.module.css';
import LoginForm from '../../components/LoginForm/LoginForm';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function LoginPage() {
  usePageTitle('Login');

  return (
    <AuthCard title="Login">
      <LoginForm />
      <p className={css.hint}>
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </AuthCard>
  );
}
