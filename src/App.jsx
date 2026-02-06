// client/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

import NavBar         from './components/NavBar';
import PrivateRoute   from './components/PrivateRoute';
import AdminRoute     from './components/AdminRoute';

import HomePage       from './pages/HomePage';
import ProductPage    from './pages/ProductPage';
import CartPage       from './pages/CartPage';
import Checkout       from './pages/Checkout';
import Orders         from './pages/Orders';
import SearchResults  from './pages/SearchResults';
import AdminDashboard from './pages/AdminDashboard';
import Login          from './pages/Login';
import Register       from './pages/Register';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import api from './api';

import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/api/products?limit=1000');
        setProducts(res.data);
      } catch (err) {
        setError('Could not fetch products. Is the API running?');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (error) return <p className="p-8 text-red-600">{error}</p>;

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <NavBar />

            <main className="flex-1">
              {loading ? (
                <p className="p-8 text-center">Loading…</p>
              ) : (
                <Routes>
                  <Route
                    path="/"
                    element={<HomePage products={products} />}
                  />
                  <Route
                    path="/product/:id"
                    element={<ProductPage products={products} />}
                  />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route
                    path="/search"
                    element={<SearchResults products={products} />}
                  />

                  <Route
                    path="/checkout/:orderId"
                    element={
                      <PrivateRoute>
                        <Checkout />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <PrivateRoute>
                        <Orders />
                      </PrivateRoute>
                    }
                  />

                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboard />
                      </AdminRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              )}
            </main>

            <footer className="text-center py-4 text-gray-500">
              E‑Commerce Project :: Francisco Jaimes
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
