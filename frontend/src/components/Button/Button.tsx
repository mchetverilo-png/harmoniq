import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import css from './Button.module.css';

interface Look {
  /** outline - без заливки, лише з рамкою */
  variant?: 'filled' | 'outline';
  size?: 's' | 'm' | 'l' | 'round';
}

const classes = ({ variant = 'filled', size = 'm' }: Look, extra = '') =>
  `${css.button} ${css[variant]} ${css[size]} ${extra}`;

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: Look & ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={classes({ variant, size }, className)}
      {...props}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: Look & ComponentProps<typeof Link> & { className?: string }) {
  return <Link className={classes({ variant, size }, className)} {...props} />;
}
