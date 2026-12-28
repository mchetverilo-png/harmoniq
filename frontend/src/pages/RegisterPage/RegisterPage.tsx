import { Link } from 'react-router';
import AuthCard from '../../components/AuthCard/AuthCard';
import css from '../../components/AuthCard/AuthForm.module.css';
import RegisterForm from '../../components/RegisterForm/RegisterForm';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function RegisterPage() {
  usePageTitle('Register');

  return (
    <AuthCard
      title="Register"
      text="Join our community of mindfulness and wellbeing!"
    >
      <RegisterForm />
      <p className={css.hint}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthCard>
  );
}
