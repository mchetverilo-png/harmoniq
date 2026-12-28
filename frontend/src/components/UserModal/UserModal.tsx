import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FormikHelpers } from 'formik';
import { Form, Formik } from 'formik';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ApiError } from '../../api/http';
import { updateProfile } from '../../api/users';
import { photoProblem } from '../../photo';
import { profileSchema } from '../../schemas';
import { useModalStore } from '../../stores/modal';
import { useUserStore } from '../../stores/user';
import { Button } from '../Button/Button';
import { Field } from '../Field/Field';
import Modal from '../Modal/Modal';
import PhotoInput from '../PhotoInput/PhotoInput';
import css from './UserModal.module.css';

interface Values {
  name: string;
}

/** Зміна імені й фото. */
export default function UserModal() {
  const queryClient = useQueryClient();
  const { user, setUser } = useUserStore();
  const closeModal = useModalStore((state) => state.closeModal);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [problem, setProblem] = useState<string>();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: ({ name }: Values) => updateProfile(name.trim(), avatar),
    meta: { loader: true },
  });

  const handleSubmit = async (
    values: Values,
    { setErrors }: FormikHelpers<Values>,
  ) => {
    if (problem) return;
    try {
      setUser(await mutateAsync(values));
      // ім'я автора написане і на картках статей
      for (const key of ['articles', 'authors', 'saved']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      toast.success('Profile updated');
      closeModal();
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      const { avatar: avatarError, ...fields } = error.errors;
      setProblem(avatarError);
      setErrors(fields);
    }
  };

  return (
    <Modal title="Edit profile" onClose={closeModal}>
      <Formik
        initialValues={{ name: user?.name ?? '' }}
        validationSchema={profileSchema}
        onSubmit={handleSubmit}
      >
        <Form className={css.form} noValidate>
          <PhotoInput
            label="Choose a photo"
            file={avatar}
            currentUrl={user?.avatarUrl}
            error={problem}
            onChange={(chosen) => {
              const found = photoProblem(chosen);
              setProblem(found);
              setAvatar(found ? null : chosen);
            }}
          />
          <Field name="name" label="Your name" autoComplete="name" />
          <Button type="submit" size="s" disabled={isPending}>
            Save
          </Button>
        </Form>
      </Formik>
    </Modal>
  );
}
