import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import SearchComponent from './SearchComponent';

export default function NavBar({ products }) {
  const { token, isAdmin, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-gray-900 p-4 text-white">
      <Link to="/" className="text-lg font-bold">Da Sto</Link>
      <SearchComponent products={products} />
      <nav aria-label="Main" className="ml-auto flex flex-wrap gap-4">
        {isAdmin && <Link to="/admin">Dashboard</Link>}
        <Link to="/cart">Cart{count > 0 && ` (${count})`}</Link>
        {token ? (
          <>
            <Link to="/orders">Orders</Link>
            <button onClick={logout} className="underline">Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
