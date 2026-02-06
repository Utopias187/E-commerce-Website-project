import { useState, useEffect } from 'react';
import api from '../api';

export default function AdminDashboard() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders,   setOrders]   = useState([]);

  /* fetch products once */
  useEffect(() => {
    api.get('/api/products?limit=1000').then(r => setProducts(r.data));
  }, []);

  /* fetch orders once */
  useEffect(() => {
    api.get('/api/orders/admin/all').then(r => setOrders(r.data));
  }, []);

  /* handlers */
  const deleteProduct = async id => {
    if (!confirm('Delete product?')) return;
    await api.delete(`/api/products/${id}`);
    setProducts(p => p.filter(x => x._id !== id));
  };

  const updateStatus = async (id, status) => {
    const { data } = await api.put(`/api/orders/${id}/status`, { status });
    setOrders(o => o.map(x => x._id === id ? data : x));
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      {/* tabs */}
      <div className="flex gap-4 border-b">
        {['products','orders'].map(t=>(
          <button key={t}
            onClick={()=>setTab(t)}
            className={`pb-2 ${tab===t?'border-b-2 border-blue-600 font-semibold':''}`}>
            {t.charAt(0).toUpperCase()+t.slice(1)}
          </button>
        ))}
      </div>

      {/* Products table */}
      {tab==='products' && (
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr><th>Name</th><th>Price</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map(p=>(
              <tr key={p._id} className="border-t">
                <td>{p.name}</td>
                <td>${p.price.toFixed(2)}</td>
                <td>{p.stock}</td>
                <td>
                  {/* simple delete button */}
                  <button onClick={()=>deleteProduct(p._id)}
                          className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Orders table */}
      {tab==='orders' && (
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr><th>Date</th><th>User</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.map(o=>(
              <tr key={o._id} className="border-t">
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>{o.user?.email}</td>
                <td>${o.total.toFixed(2)}</td>
                <td>
                  <select value={o.status}
                          onChange={e=>updateStatus(o._id, e.target.value)}
                          className="border px-1">
                    {['pending','paid','shipped','delivered'].map(s=>
                      <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
