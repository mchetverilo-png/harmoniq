import css from './ProgressBar.module.css';

const levels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

function strengthOf(password: string) {
  if (password.length < 8) return 0;
  const signs = [
    password.length >= 12,
    /\p{Ll}/u.test(password) && /\p{Lu}/u.test(password),
    /\d/.test(password),
    /[^\p{L}\d]/u.test(password),
  ];
  return Math.max(1, signs.filter(Boolean).length);
}

/** Наскільки надійний пароль. */
export default function ProgressBar({ password }: { password: string }) {
  const strength = strengthOf(password);
  const level = password ? levels[strength] : '';

  return (
    <div className={css.progress}>
      <div
        role="progressbar"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength}
        aria-valuetext={level}
        className={css.track}
      >
        <span className={css.bar} style={{ width: `${strength * 25}%` }} />
      </div>
      <span className={css.level}>{level}</span>
    </div>
  );
}
