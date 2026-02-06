import { useEffect, useState } from 'react';
import api from '../api';

export default function Orders(){
  const [orders,setOrders] = useState([]);
  useEffect(()=>{
    api.get('/api/orders').then(r=>setOrders(r.data));
  },[]);
  return (
    <div className="p-8 space-y-4">
      <h2 className="text-xl font-bold">Your Orders</h2>
      {orders.map(o=>(
        <div key={o._id} className="border p-4 rounded">
          <p><strong>Date:</strong> {new Date(o.createdAt).toLocaleDateString()}</p>
          <p><strong>Total:</strong> ${o.total.toFixed(2)}</p>
          <p><strong>Status:</strong> {o.status}</p>
        </div>
      ))}
    </div>
  );
}
