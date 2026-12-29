import css from './Avatar.module.css';

interface AvatarProps {
  user: { name: string; avatarUrl: string | null };
  className?: string;
}

/** Ім'я завжди написане поруч, тому для читача екрана фото порожнє. */
export default function Avatar({ user, className = '' }: AvatarProps) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt=""
        loading="lazy"
        className={`${css.avatar} ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      className={`${css.avatar} ${css.initial} ${className}`}
      aria-hidden="true"
    >
      <text x="20" y="26" textAnchor="middle" className={css.letter}>
        {user.name.charAt(0).toUpperCase()}
      </text>
    </svg>
  );
}
