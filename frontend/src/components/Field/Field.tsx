import { useField } from 'formik';
import type { ComponentProps } from 'react';
import { useId, useState } from 'react';
import Icon from '../Icon/Icon';
import css from './Field.module.css';

interface BaseProps {
  name: string;
  label: string;
}

/** Зв'язує поле з Formik і з текстом помилки під ним. */
function useFieldProps(name: string) {
  const id = useId();
  const [field, { touched, error }] = useField<string>(name);
  const message = touched ? error : undefined;

  return {
    message,
    errorId: `${id}-error`,
    control: {
      ...field,
      id,
      'aria-invalid': Boolean(message),
      'aria-describedby': message ? `${id}-error` : undefined,
    },
  };
}

export function FieldError({ id, text }: { id?: string; text?: string }) {
  return text ? (
    <p id={id} className={css.error}>
      {text}
    </p>
  ) : null;
}

export function Field({
  name,
  label,
  ...props
}: BaseProps & ComponentProps<'input'>) {
  const { control, message, errorId } = useFieldProps(name);

  return (
    <div className={css.field}>
      <label htmlFor={control.id} className={css.label}>
        {label}
      </label>
      <input className={css.control} {...props} {...control} />
      <FieldError id={errorId} text={message} />
    </div>
  );
}

export function TextareaField({
  name,
  label,
  className = '',
  ...props
}: BaseProps & ComponentProps<'textarea'>) {
  const { control, message, errorId } = useFieldProps(name);

  return (
    <div className={css.field}>
      <label htmlFor={control.id} className={css.label}>
        {label}
      </label>
      <textarea
        className={`${css.control} ${className}`}
        {...props}
        {...control}
      />
      <FieldError id={errorId} text={message} />
    </div>
  );
}

export function PasswordField({
  name,
  label,
  autoComplete,
}: BaseProps & { autoComplete: string }) {
  const { control, message, errorId } = useFieldProps(name);
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className={css.field}>
      <label htmlFor={control.id} className={css.label}>
        {label}
      </label>
      <div className={css.password}>
        <input
          className={css.control}
          type={isVisible ? 'text' : 'password'}
          placeholder="*********"
          autoComplete={autoComplete}
          {...control}
        />
        <button
          type="button"
          className={css.eye}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          onClick={() => setIsVisible(!isVisible)}
        >
          <Icon name={isVisible ? 'eye' : 'eyeOff'} size={18} />
        </button>
      </div>
      <FieldError id={errorId} text={message} />
    </div>
  );
}
