import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function AdminRoute() {
  const { userInfo } = useSelector((s) => s.auth);
  return userInfo?.isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
