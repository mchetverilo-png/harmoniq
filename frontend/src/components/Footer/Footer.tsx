import { Link } from 'react-router';
import logo from '../../assets/logo.svg';
import { useUserStore } from '../../stores/user';
import css from './Footer.module.css';

const year = new Date().getFullYear();

export default function Footer() {
  const user = useUserStore((state) => state.user);

  return (
    <footer className={css.footer}>
      <div className={`container ${css.content}`}>
        <Link to="/" className={css.logo}>
          <img src={logo} width={152} height={38} alt="Harmoniq" />
        </Link>
        <p className={css.rights}>© {year} Harmoniq. All rights reserved.</p>
        <nav aria-label="Footer">
          <ul className={css.links}>
            <li>
              <Link to="/articles" className={css.link}>
                Articles
              </Link>
            </li>
            {user && (
              <li>
                <Link to="/profile" className={css.link}>
                  Account
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
