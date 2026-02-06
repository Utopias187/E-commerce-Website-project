// client/src/pages/CartPage.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function CartPage() {
  const { items, remove, add, total } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();

  /* subtotal + flat‑rate shipping */
  const shipping = 5.99;
  const grandTotal = total + shipping;

  /* 1️⃣  handle “Proceed to Checkout” -------------------- */
  const handleCheckout = async () => {
    if (!token) return navigate('/login', { replace: true });

    try {
      /* quick placeholder shipping address */
      const shipInfo = {
        address: '123 Main St',
        city: 'Austin',
        zip: '00000',
        country: 'US'
      };

      /* POST /api/orders */
      const { data: order } = await api.post('/api/orders', {
        items: items.map(i => ({
          product: i.product._id,
          qty: i.qty
        })),
        shipping: shipInfo
      });

      navigate(`/checkout/${order._id}`);
    } catch (err) {
      console.error(err);
      alert('Unable to create order—try again.');
    }
  };

  /* 2️⃣  empty cart message -------------------------------- */
  if (!items.length)
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl mb-4">Your cart is empty</h2>
        <Link to="/" className="text-blue-600 underline">
          Continue Shopping
        </Link>
      </div>
    );

  /* 3️⃣  render cart -------------------------------------- */
  return (
    <div className="p-8 space-y-8">
      <h1 className="text-2xl font-bold">Shopping Cart</h1>

      {/* items */}
      <div className="space-y-4">
        {items.map(({ product, qty, price }) => (
          <div
            key={product._id}
            className="flex items-center gap-4 border p-4 rounded"
          >
            <img src={product.image || '/placeholder.png'} alt={product.name} className="w-16 h-16 object-cover" />
            <div className="flex-1">
              <h3 className="font-semibold">{product.name}</h3>
              <p>${price.toFixed(2)}</p>
            </div>

            {/* quantity controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => qty > 1 && add({ ...product, qty: -1 })}
                className="px-2 border rounded"
              >
                –
              </button>
              <span>{qty}</span>
              <button
                onClick={() => add(product)}
                className="px-2 border rounded"
              >
                +
              </button>
            </div>

            <button
              onClick={() => remove(product._id)}
              className="text-red-600 ml-4"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* summary */}
      <div className="border p-6 rounded max-w-sm ml-auto">
        <h3 className="text-lg font-bold mb-4">Order Summary</h3>
        <div className="flex justify-between mb-2">
          <span>Subtotal</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span>Shipping</span>
          <span>${shipping.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-semibold text-xl border-t pt-2">
          <span>Total</span>
          <span>${grandTotal.toFixed(2)}</span>
        </div>

        <button
          onClick={handleCheckout}
          className="bg-blue-600 text-white w-full py-2 mt-4 rounded"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
