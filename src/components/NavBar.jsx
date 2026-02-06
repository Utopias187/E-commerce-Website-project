/* client/src/components/NavBar.jsx */
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import jwtDecode from 'jwt-decode';

export default function NavBar() {
  const { token, logout } = useAuth();
  const { items } = useCart();
  const cartQty = items.reduce((s, i) => s + i.qty, 0);
  const role = token ? jwtDecode(token).role : '';

  return (
    <header className="bg-gray-900 text-white p-4 flex items-center gap-6">
      <Link to="/" className="font-bold text-lg">Da Sto</Link>

      <nav className="flex gap-4 flex-1">
        <Link to="/">Home</Link>
        {role === 'admin' && <Link to="/admin">Dashboard</Link>}
        <Link to="/orders">Orders</Link>
      </nav>

      <Link to="/cart" className="relative">
        Cart
        {cartQty > 0 && (
          <span className="absolute -top-2 -right-4 bg-red-600 rounded-full px-2 text-xs">
            {cartQty}
          </span>
        )}
      </Link>

      {token ? (
        <button onClick={logout} className="ml-6 underline">Logout</button>
      ) : (
        <>
          <Link to="/login" className="ml-6">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </header>
  );
}
