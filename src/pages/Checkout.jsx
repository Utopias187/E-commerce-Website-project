import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '../api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [msg, setMsg]     = useState('');
  const stripe   = useStripe();
  const elements = useElements();
  const { clear } = useCart();
  const nav = useNavigate();

  useEffect(() => {
    api.get(`/api/orders`).then(r=>{
      const o=r.data.find(x=>x._id===orderId);
      setOrder(o);
    });
  }, [orderId]);

  const pay = async e => {
    e.preventDefault();
    const { data } = await api.post('/api/payments/intent', {
      amount: order.total,
      orderId
    });
    const { error, paymentIntent } =
      await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: { card: elements.getElement(CardElement) }
      });
    if (error) return setMsg(error.message);

    // mark order paid (optional admin route or public put)
    await api.put(`/api/orders/${orderId}`, { status:'paid' });
    clear();
    nav('/orders', { replace:true });
  };

  if (!order) return <p className="p-8">Loading…</p>;

  return (
    <form onSubmit={pay} className="max-w-md mx-auto space-y-4 p-8">
      <h2 className="text-xl font-bold mb-4">Pay ${order.total.toFixed(2)}</h2>
      <CardElement />
      <button className="bg-green-600 text-white px-4 py-2 w-full mt-4">
        Pay
      </button>
      {msg && <p className="text-red-600 text-center">{msg}</p>}
    </form>
  );
}
