import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { useSession } from '../../hooks/useSession';
import Footer from '../Footer/Footer';
import Header from '../Header/Header';
import { Spinner } from '../Loader/Loader';
import Modals from '../Modals/Modals';
import css from './Layout.module.css';

export default function Layout() {
  useSession();

  return (
    <div className={css.layout}>
      <Header />
      <main className={css.main}>
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Modals />
      <ScrollRestoration />
    </div>
  );
}
