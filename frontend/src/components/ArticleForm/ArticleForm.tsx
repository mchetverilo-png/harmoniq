import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FormikHelpers } from 'formik';
import { Form, Formik } from 'formik';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import { sendArticle } from '../../api/articles';
import { ApiError } from '../../api/http';
import type { Article } from '../../api/types';
import { photoProblem } from '../../photo';
import type { ArticleValues } from '../../schemas';
import { articleSchema } from '../../schemas';
import { Button } from '../Button/Button';
import { Field, TextareaField } from '../Field/Field';
import PhotoInput from '../PhotoInput/PhotoInput';
import css from './ArticleForm.module.css';

/** Сьогодні за годинником користувача, yyyy-mm-dd. */
const today = () => new Date().toLocaleDateString('sv-SE');

interface ArticleFormProps {
  /** Стаття, яку редагуємо. Без неї форма створює нову. */
  article?: Article;
  /** Користувач щось ввів або вибрав. */
  onEdit?: () => void;
}

export default function ArticleForm({ article, onEdit }: ArticleFormProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<File | null>(null);
  const [problem, setProblem] = useState<string>();
  const [initialValues] = useState<ArticleValues>(() => ({
    title: article?.title ?? '',
    publishedOn: article?.publishedOn ?? today(),
    text: article?.text ?? '',
  }));

  const { mutateAsync, isPending } = useMutation({
    mutationFn: (values: ArticleValues) =>
      sendArticle(values, photo, article?.id),
    meta: { loader: true },
  });

  const isPhotoMissing = !photo && !article;

  const handleSubmit = async (
    values: ArticleValues,
    { setErrors }: FormikHelpers<ArticleValues>,
  ) => {
    if (isPhotoMissing || problem) return;
    try {
      const saved = await mutateAsync(values);
      // стаття є в багатьох списках, а в автора змінилась кількість
      for (const key of ['articles', 'authors', 'saved']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      queryClient.setQueryData(['articles', 'one', saved.id], saved);
      toast.success(article ? 'Changes saved' : 'Article published');
      await navigate(`/articles/${saved.id}`);
    } catch (error) {
      // саме повідомлення вже показав queryClient
      if (!(error instanceof ApiError)) throw error;
      const { photo: photoError, ...fields } = error.errors;
      setProblem(photoError);
      setErrors(fields);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={articleSchema}
      onSubmit={handleSubmit}
    >
      <Form
        className={css.form}
        noValidate
        onChange={onEdit}
        onSubmitCapture={() => {
          if (isPhotoMissing) setProblem((old) => old ?? 'Choose a photo');
        }}
      >
        <div className={css.grid}>
          <div className={css.photo}>
            <PhotoInput
              label="Choose a photo"
              shape="card"
              file={photo}
              currentUrl={article?.photoUrl}
              error={problem}
              onChange={(chosen) => {
                const found = photoProblem(chosen);
                setProblem(found);
                setPhoto(found ? null : chosen);
              }}
            />
          </div>
          <div className={css.title}>
            <Field name="title" label="Title" placeholder="Enter the title" />
            <Field name="publishedOn" type="date" label="Publication date" />
          </div>
          <div className={css.text}>
            <TextareaField
              name="text"
              label="Text"
              placeholder="Enter a text"
              className={css.textarea}
            />
          </div>
          <Button type="submit" className={css.submit} disabled={isPending}>
            {article ? 'Save changes' : 'Publish Article'}
          </Button>
        </div>
      </Form>
    </Formik>
  );
}
