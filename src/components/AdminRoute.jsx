import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import jwtDecode from 'jwt-decode';

export default function AdminRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  const { role } = jwtDecode(token);
  return role === 'admin' ? children : <Navigate to="/" replace />;
}
