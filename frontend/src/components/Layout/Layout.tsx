import { Suspense } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';
import logo from '../../assets/logo.svg';
import { useSession } from '../../hooks/useSession';
import { Spinner } from '../Loader/Loader';
import css from './Layout.module.css';

export default function Layout() {
  useSession();

  return (
    <div className={css.layout}>
      <header className={css.header}>
        <div className="container">
          <Link to="/" className={css.logo}>
            <img src={logo} width={152} height={38} alt="Harmoniq" />
          </Link>
        </div>
      </header>
      <main className={css.main}>
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
    </div>
  );
}
