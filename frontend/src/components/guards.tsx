import { Navigate, Outlet } from 'react-router';
import { useSession } from '../hooks/useSession';
import { useUserStore } from '../stores/user';

export function PrivateRoute() {
  const user = useUserStore((state) => state.user);
  const { isPending } = useSession();

  if (user) return <Outlet />;
  // cookie може бути, навіть якщо localStorage порожній
  return isPending ? null : <Navigate to="/login" replace />;
}

/** Вхід і реєстрація потрібні лише гостю. */
export function GuestRoute() {
  const user = useUserStore((state) => state.user);
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
