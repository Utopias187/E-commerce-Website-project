import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import { formatPrice } from '../utils/money';

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];

function Table({ headings, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border bg-white text-left [&_td]:p-2 [&_th]:p-2 [&_tr]:border-t">
        <thead className="bg-gray-100"><tr>{headings.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const attempt = async (action, fallback) => {
    setError('');
    try { await action(); } catch (err) { setError(errorMessage(err, fallback)); }
  };

  useEffect(() => {
    Promise.all([api.get('/api/products?limit=100'), api.get('/api/orders/admin/all')])
      .then(([p, o]) => { setProducts(p.data); setOrders(o.data); })
      .catch(err => setError(errorMessage(err, 'Could not load the dashboard')));
  }, []);

  const deleteProduct = ({ _id, name }) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    attempt(async () => {
      await api.delete(`/api/products/${_id}`);
      setProducts(list => list.filter(p => p._id !== _id));
    }, 'Could not delete the product');
  };

  const updateStatus = (id, status) => attempt(async () => {
    const { data } = await api.put(`/api/orders/${id}/status`, { status });
    setOrders(list => list.map(o => (o._id === id ? data : o)));
  }, 'Could not update the order');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin dashboard</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="flex gap-4 border-b">
        {['products', 'orders'].map(t => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}
                  className={`pb-2 capitalize ${tab === t ? 'border-b-2 border-blue-600 font-semibold' : ''}`}>{t}</button>
        ))}
      </div>

      {tab === 'products' ? (
        <Table headings={['Name', 'Price', 'Stock', 'Actions']}>
          {products.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td><td>{formatPrice(p.price)}</td><td>{p.stock}</td>
              <td><button onClick={() => deleteProduct(p)} aria-label={`Delete ${p.name}`} className="error">Delete</button></td>
            </tr>
          ))}
        </Table>
      ) : (
        <Table headings={['Date', 'Customer', 'Total', 'Status']}>
          {orders.map(o => (
            <tr key={o._id}>
              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
              <td>{o.user?.email ?? 'Deleted account'}</td>
              <td>{formatPrice(o.total)}</td>
              <td>
                <select value={o.status} aria-label={`Status of order for ${o.user?.email}`} className="border p-1"
                        disabled={o.status === 'cancelled'}
                        onChange={e => updateStatus(o._id, e.target.value)}>
                  {STATUSES.map(s => <option key={s} disabled={s === 'pending'}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
