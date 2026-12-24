import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import api, { errorMessage } from '../api';
import Field from '../components/Field';
import OrderSummary from '../components/OrderSummary';
import { useCart } from '../context/CartContext';

const FIELDS = [
  ['name', 'Full name', 'name'],
  ['address', 'Street address', 'street-address'],
  ['city', 'City', 'address-level2'],
  ['state', 'State', 'address-level1'],
  ['zip', 'ZIP code', 'postal-code'],
];

export default function Shipping() {
  const { items, total, clear } = useCart();
  const [form, setForm] = useState({ name: '', address: '', city: '', state: '', zip: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  if (!items.length)
    return <p>Your cart is empty. <Link to="/" className="link">Continue shopping</Link></p>;

  const placeOrder = async e => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      // Send only what was chosen. The server looks up prices and works out the total.
      const { data: order } = await api.post('/api/orders', {
        items: items.map(i => ({ product: i.product._id, qty: i.qty })),
        shipping: form,
      });
      navigate(`/checkout/${order._id}`, { replace: true });
      clear(); // the order now holds the items, and can be paid later from Orders
    } catch (err) {
      setError(errorMessage(err, 'Could not place the order. Please try again.'));
      setSending(false);
    }
  };

  return (
    <form onSubmit={placeOrder} className="grid gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Shipping address</h1>
        {FIELDS.map(([key, label, autoComplete]) => (
          <Field key={key} label={label} autoComplete={autoComplete} required maxLength={key === 'zip' ? 12 : 120}
                 value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
        ))}
      </div>
      <OrderSummary subtotal={total}>
        <button className="btn w-full" disabled={sending}>{sending ? 'Placing order…' : 'Place order'}</button>
        {error && <p role="alert" className="error">{error}</p>}
      </OrderSummary>
    </form>
  );
}
