import * as Yup from 'yup';
import { plainText } from './plainText';

// межі ті самі, що й на сервері
const email = Yup.string()
  .trim()
  .max(64, 'Email must be at most 64 characters')
  .matches(/^\S+@\S+\.\S{2,}$/, 'Enter a valid email')
  .required('Enter your email');

const password = Yup.string()
  .min(8, 'Password must be 8-64 characters')
  .max(64, 'Password must be 8-64 characters')
  .required('Enter a password');

const name = Yup.string()
  .trim()
  .min(2, 'Name must be 2-32 characters')
  .max(32, 'Name must be 2-32 characters')
  .required('Enter your name');

export const profileSchema = Yup.object({ name });

export const registerSchema = Yup.object({
  name,
  email,
  password,
  repeatPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match')
    .required('Repeat your password'),
});

export const articleSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, 'Title must be 3-48 characters')
    .max(48, 'Title must be 3-48 characters')
    .required('Enter the title'),
  publishedOn: Yup.string()
    .matches(/^[12]\d{3}-\d{2}-\d{2}$/, 'Enter a real date')
    .required('Choose the date'),
  // у полі HTML, а ліміт стосується самого тексту
  text: Yup.string()
    .required('Enter the text')
    .test('length', 'Text must be 100-4000 characters', (html) => {
      const { length } = plainText(html);
      return length >= 100 && length <= 4000;
    }),
});

export type ArticleValues = Yup.InferType<typeof articleSchema>;

export const loginSchema = Yup.object({ email, password });
