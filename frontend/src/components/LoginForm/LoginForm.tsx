import { useMutation } from '@tanstack/react-query';
import { Form, Formik } from 'formik';
import { logIn } from '../../api/auth';
import { useSignIn } from '../../hooks/useSession';
import { loginSchema } from '../../schemas';
import css from '../AuthCard/AuthForm.module.css';
import { Button } from '../Button/Button';
import { Field, PasswordField } from '../Field/Field';

export default function LoginForm() {
  // на головну веде GuestRoute, щойно з'являється користувач
  const signIn = useSignIn();
  const { mutate, isPending } = useMutation({
    mutationFn: logIn,
    meta: { loader: true },
    onSuccess: signIn,
  });

  return (
    <Formik
      initialValues={{ email: '', password: '' }}
      validationSchema={loginSchema}
      onSubmit={({ email, password }) =>
        mutate({ email: email.trim(), password })
      }
    >
      <Form className={css.form} noValidate>
        <Field
          name="email"
          type="email"
          label="Enter your email address"
          placeholder="email@gmail.com"
          autoComplete="email"
        />
        <PasswordField
          name="password"
          label="Enter a password"
          autoComplete="current-password"
        />
        <Button type="submit" size="s" disabled={isPending}>
          Login
        </Button>
      </Form>
    </Formik>
  );
}
