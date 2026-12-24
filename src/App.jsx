import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import api from './api';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AdminRoute from './components/AdminRoute';
import NavBar from './components/NavBar';
import PrivateRoute from './components/PrivateRoute';
import AdminDashboard from './pages/AdminDashboard';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Orders from './pages/Orders';
import ProductPage from './pages/ProductPage';
import Register from './pages/Register';
import SearchResults from './pages/SearchResults';
import Shipping from './pages/Shipping';

const priv = page => <PrivateRoute>{page}</PrivateRoute>;

/* Pages that list products wait for them; the other pages work without them. */
function Catalog({ status, children }) {
  if (status === 'loading') return <p>Loading products…</p>;
  if (status === 'failed')
    return <p role="alert" className="error">Could not load products. Is the API running?</p>;
  return children;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    api.get('/api/products?limit=100')
      .then(res => { setProducts(res.data); setStatus('ready'); })
      .catch(() => setStatus('failed'));
  }, []);

  const catalog = page => <Catalog status={status}>{page}</Catalog>;

  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="flex min-h-screen flex-col">
            <NavBar products={products} />
            <main className="mx-auto w-full max-w-5xl flex-1 p-6">
              <Routes>
                <Route path="/" element={catalog(<HomePage products={products} />)} />
                <Route path="/search" element={catalog(<SearchResults products={products} />)} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/checkout" element={priv(<Shipping />)} />
                <Route path="/checkout/:orderId" element={priv(<Checkout />)} />
                <Route path="/orders" element={priv(<Orders />)} />
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <footer className="p-4 text-center text-gray-600">E-Commerce Project by Francisco Jaimes</footer>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
