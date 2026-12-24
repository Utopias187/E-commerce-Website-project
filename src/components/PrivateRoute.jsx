import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

/* Sends visitors to log in, then back to the page they wanted. */
export default function PrivateRoute({ children }) {
  const { token } = useAuth();
  const { pathname } = useLocation();
  return token ? children : <Navigate to="/login" replace state={{ from: pathname }} />;
}
