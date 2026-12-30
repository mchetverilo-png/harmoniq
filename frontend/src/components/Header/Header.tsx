import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import logo from '../../assets/logo.svg';
import { useModalStore } from '../../stores/modal';
import { useUserStore } from '../../stores/user';
import Avatar from '../Avatar/Avatar';
import { Button, ButtonLink } from '../Button/Button';
import Icon from '../Icon/Icon';
import css from './Header.module.css';

const guestLinks = [
  { to: '/', text: 'Home' },
  { to: '/articles', text: 'Articles' },
  { to: '/creators', text: 'Creators' },
  { to: '/login', text: 'Log in' },
];

const userLinks = [
  ...guestLinks.slice(0, 3),
  { to: '/profile', text: 'My Profile' },
];

export default function Header() {
  const user = useUserStore((state) => state.user);
  const openModal = useModalStore((state) => state.openModal);
  const { key, pathname } = useLocation();
  const [menuKey, setMenuKey] = useState<string | null>(null);
  // меню відкрите лише на тій сторінці, де його відкрили
  const isMenuOpen = menuKey === key;

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuKey(null);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  let action = <ButtonLink to="/register">Join now</ButtonLink>;
  if (user) {
    // на /create така сама форма вже на сторінці
    action = (
      <Button
        disabled={pathname === '/create'}
        onClick={() => openModal('create-article')}
      >
        Create an article
      </Button>
    );
  }

  return (
    <header className={css.header}>
      <div className={`container ${css.bar}`}>
        <Link to="/" className={css.logo}>
          <img src={logo} width={152} height={38} alt="Harmoniq" />
        </Link>

        <div
          id="menu"
          className={`${css.menu} ${isMenuOpen ? css.menuOpen : ''}`}
        >
          <nav aria-label="Main">
            <ul className={css.links}>
              {(user ? userLinks : guestLinks).map(({ to, text }) => (
                <li key={to}>
                  <NavLink to={to} end={to === '/'} className={css.link}>
                    {text}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className={css.menuAction}>{action}</div>
          {user && (
            <div className={css.user}>
              <button
                type="button"
                className={css.profile}
                aria-label={`Edit profile: ${user.name}`}
                onClick={() => openModal('profile')}
              >
                <Avatar user={user} className={css.avatar} />
                <span className={css.name}>{user.name}</span>
              </button>
              <button
                type="button"
                className={css.exit}
                aria-label="Log out"
                onClick={() => openModal('logout')}
              >
                <Icon name="logout" size={20} strokeWidth={1.2} />
              </button>
            </div>
          )}
        </div>

        <div className={css.barAction}>{action}</div>
        <button
          type="button"
          className={css.burger}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="menu"
          onClick={() => setMenuKey(isMenuOpen ? null : key)}
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
  );
}
