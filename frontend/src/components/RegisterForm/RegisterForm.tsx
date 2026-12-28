import { Form, Formik } from 'formik';
import { useNavigate } from 'react-router';
import { registerSchema } from '../../schemas';
import { useRegistrationStore } from '../../stores/registration';
import { Button } from '../Button/Button';
import css from '../AuthCard/AuthForm.module.css';
import { Field, PasswordField } from '../Field/Field';
import ProgressBar from '../ProgressBar/ProgressBar';

export default function RegisterForm() {
  const navigate = useNavigate();
  const { values: saved, errors, save } = useRegistrationStore();

  return (
    <Formik
      initialValues={{
        name: saved?.name ?? '',
        email: saved?.email ?? '',
        password: saved?.password ?? '',
        repeatPassword: saved?.password ?? '',
      }}
      // помилки сервера, якщо він відхилив реєстрацію на кроці з фото
      initialErrors={errors}
      initialTouched={{
        name: Boolean(errors.name),
        email: Boolean(errors.email),
        password: Boolean(errors.password),
      }}
      validationSchema={registerSchema}
      onSubmit={async ({ name, email, password }) => {
        save({ name: name.trim(), email: email.trim(), password });
        await navigate('/photo');
      }}
    >
      {({ values }) => (
        <Form className={css.form} noValidate>
          <Field
            name="name"
            label="Enter your name"
            placeholder="Max"
            autoComplete="name"
          />
          <Field
            name="email"
            type="email"
            label="Enter your email address"
            placeholder="email@gmail.com"
            autoComplete="email"
          />
          <PasswordField
            name="password"
            label="Create a strong password"
            autoComplete="new-password"
          />
          <PasswordField
            name="repeatPassword"
            label="Repeat your password"
            autoComplete="new-password"
          />
          <ProgressBar password={values.password} />
          <Button type="submit" size="s">
            Create account
          </Button>
        </Form>
      )}
    </Formik>
  );
}
