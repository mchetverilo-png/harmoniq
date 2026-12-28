import { Navigate, Outlet } from 'react-router';
import { useUserStore } from '../stores/user';

export function PrivateRoute() {
  const user = useUserStore((state) => state.user);
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

/** Вхід і реєстрація потрібні лише гостю. */
export function GuestRoute() {
  const user = useUserStore((state) => state.user);
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
