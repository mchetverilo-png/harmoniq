import { useId, useState } from 'react';
import { photoTypes } from '../../photo';
import { FieldError } from '../Field/Field';
import Icon from '../Icon/Icon';
import css from './PhotoInput.module.css';

interface PhotoInputProps {
  label: string;
  file: File | null;
  onChange: (file: File) => void;
  error?: string;
  /** Фото, яке вже є на сервері. */
  currentUrl?: string | null;
  shape?: 'circle' | 'card';
}

/** Вибір фото з попереднім переглядом. */
export default function PhotoInput({
  label,
  file,
  onChange,
  error,
  currentUrl,
  shape = 'circle',
}: PhotoInputProps) {
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);

  // батько міг не прийняти файл, тоді показувати його не треба
  const src = (file && preview) ?? currentUrl;

  return (
    <div>
      <label className={`${css.photo} ${css[shape]}`}>
        <span className="visually-hidden">{label}</span>
        <input
          type="file"
          accept={photoTypes}
          className="visually-hidden"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id : undefined}
          onChange={({ target }) => {
            const chosen = target.files?.[0];
            if (chosen) {
              setPreview(URL.createObjectURL(chosen));
              onChange(chosen);
            }
            // щоб той самий файл можна було вибрати ще раз
            target.value = '';
          }}
        />
        {src ? (
          <img
            src={src}
            alt="Selected"
            className={css.preview}
            onLoad={() => URL.revokeObjectURL(src)}
          />
        ) : (
          <Icon name="camera" size={shape === 'circle' ? 88 : 120} />
        )}
      </label>
      <FieldError id={id} text={error} />
    </div>
  );
}
