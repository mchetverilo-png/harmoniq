import { useMutation } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { register } from '../../api/auth';
import { ApiError } from '../../api/http';
import { useSignIn } from '../../hooks/useSession';
import { photoProblem } from '../../photo';
import type { RegisterValues } from '../../stores/registration';
import { useRegistrationStore } from '../../stores/registration';
import css from '../AuthCard/AuthForm.module.css';
import { Button } from '../Button/Button';
import PhotoInput from '../PhotoInput/PhotoInput';

export default function UploadForm({ values }: { values: RegisterValues }) {
  const navigate = useNavigate();
  const signIn = useSignIn();
  const { reject, clear } = useRegistrationStore();
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string>();

  const { mutate, isPending } = useMutation({
    mutationFn: (avatar: File) => register(values, avatar),
    meta: { loader: true },
    onSuccess: async (user) => {
      await signIn(user);
      clear();
    },
    onError: async (error) => {
      if (!(error instanceof ApiError)) return;
      const { avatar, ...fields } = error.errors;
      setProblem(avatar);
      // наприклад, email зайнятий: виправити його можна лише на першому кроці
      if (Object.keys(fields).length > 0) {
        reject(fields);
        await navigate('/register');
      }
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!file) setProblem('Choose a photo');
    else if (!problem) mutate(file);
  };

  return (
    <form className={css.form} onSubmit={handleSubmit}>
      <PhotoInput
        label="Choose a photo"
        file={file}
        error={problem}
        onChange={(chosen) => {
          const found = photoProblem(chosen);
          setProblem(found);
          setFile(found ? null : chosen);
        }}
      />
      <Button type="submit" size="s" disabled={isPending}>
        Save
      </Button>
    </form>
  );
}
