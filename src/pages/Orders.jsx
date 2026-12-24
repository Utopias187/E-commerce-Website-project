import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import api, { errorMessage } from '../api';
import { formatPrice } from '../utils/money';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/orders')
      .then(res => setOrders(res.data))
      .catch(err => setError(errorMessage(err, 'Could not load your orders')));
  }, []);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!orders) return <p>Loading…</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Your orders</h1>
      {!orders.length && <p>You have no orders yet.</p>}
      {orders.map(o => (
        <article key={o._id} className="card space-y-1">
          <p><strong>Date:</strong> {new Date(o.createdAt).toLocaleDateString()}</p>
          <p><strong>Items:</strong> {o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
          <p><strong>Total:</strong> {formatPrice(o.total)}</p>
          <p><strong>Status:</strong> {o.status}</p>
          {o.status === 'pending' && <Link to={`/checkout/${o._id}`} className="link">Pay for this order</Link>}
        </article>
      ))}
    </div>
  );
}
