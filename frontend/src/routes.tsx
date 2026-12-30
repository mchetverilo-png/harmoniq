import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import ErrorPage from './components/ErrorPage/ErrorPage';
import Layout from './components/Layout/Layout';
import { GuestRoute, PrivateRoute } from './components/guards';

const ArticlePage = lazy(() => import('./pages/ArticlePage/ArticlePage'));
const ArticlesPage = lazy(() => import('./pages/ArticlesPage/ArticlesPage'));
const AuthorPage = lazy(() => import('./pages/AuthorPage/AuthorPage'));
const CreateArticlePage = lazy(
  () => import('./pages/CreateArticlePage/CreateArticlePage'),
);
const CreatorsPage = lazy(() => import('./pages/CreatorsPage/CreatorsPage'));
const EditArticlePage = lazy(
  () => import('./pages/EditArticlePage/EditArticlePage'),
);
const HomePage = lazy(() => import('./pages/HomePage/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage/LoginPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage/NotFoundPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage/RegisterPage'));
const UploadPhotoPage = lazy(
  () => import('./pages/UploadPhotoPage/UploadPhotoPage'),
);

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/articles', element: <ArticlesPage /> },
      { path: '/articles/:id', element: <ArticlePage /> },
      { path: '/creators', element: <CreatorsPage /> },
      { path: '/authors/:id', element: <AuthorPage /> },
      {
        element: <PrivateRoute />,
        children: [
          { path: '/create', element: <CreateArticlePage /> },
          { path: '/articles/:id/edit', element: <EditArticlePage /> },
          { path: '/profile', element: <AuthorPage /> },
        ],
      },
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/photo', element: <UploadPhotoPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
