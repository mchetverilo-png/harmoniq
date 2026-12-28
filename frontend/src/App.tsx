import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { createQueryClient } from './api/queryClient';
import Providers from './Providers';
import { routes } from './routes';

const router = createBrowserRouter(routes);
const queryClient = createQueryClient();

export default function App() {
  return (
    <Providers queryClient={queryClient}>
      <RouterProvider router={router} />
    </Providers>
  );
}
