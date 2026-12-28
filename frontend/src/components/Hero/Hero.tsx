import { useUserStore } from '../../stores/user';
import { ButtonLink } from '../Button/Button';
import css from './Hero.module.css';

export default function Hero() {
  const user = useUserStore((state) => state.user);

  return (
    <section className={`container ${css.hero}`}>
      <div className={css.content}>
        <h1 className={css.title}>
          Find your <em>harmony</em>{' '}
          <span className={css.ending}>in community</span>
        </h1>
        <div className={css.actions}>
          <ButtonLink to="#popular" size="l">
            Go to Articles
          </ButtonLink>
          {!user && (
            <ButtonLink to="/register" variant="outline" size="l">
              Register
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
