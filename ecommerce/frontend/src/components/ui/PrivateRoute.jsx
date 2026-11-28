import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function PrivateRoute() {
  const { userInfo } = useSelector((s) => s.auth);
  return userInfo ? <Outlet /> : <Navigate to="/login" replace />;
}
