import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js/pure';
import api, { errorMessage } from '../api';
import { formatPrice } from '../utils/money';

const PUBLIC_KEY = import.meta.env.VITE_STRIPE_PK;
const stripePromise = PUBLIC_KEY ? loadStripe(PUBLIC_KEY) : null;

export function PaymentForm({ order }) {
  const stripe   = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  /* Returns a message if the card was refused. */
  const takePayment = async () => {
    const { data } = await api.post('/api/payments/intent', { orderId: order._id });
    if (data.order) return null; // it was already paid
    const result = await stripe.confirmCardPayment(data.clientSecret, {
      payment_method: { card: elements.getElement(CardElement) },
    });
    if (result.error) return result.error.message;
    // The server asks Stripe whether the payment really went through.
    await api.post('/api/payments/confirm', { orderId: order._id });
    return null;
  };

  const pay = async e => {
    e.preventDefault();
    setPaying(true);
    setError('');
    try {
      const refused = await takePayment();
      if (!refused) return navigate('/orders', { replace: true });
      setError(refused);
    } catch (err) {
      setError(errorMessage(err, 'Could not confirm the payment. Check Orders before trying again.'));
    }
    setPaying(false);
  };

  return (
    <form onSubmit={pay} className="space-y-4">
      <div className="field"><CardElement /></div>
      <button className="btn w-full" disabled={!stripe || paying}>
        {paying ? 'Paying…' : `Pay ${formatPrice(order.total)}`}
      </button>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
  );
}

export default function Checkout() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/api/orders/${orderId}`)
      .then(res => setOrder(res.data))
      .catch(err => setError(errorMessage(err, 'Could not load this order')));
  }, [orderId]);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!order) return <p>Loading…</p>;
  if (order.status !== 'pending') return <Navigate to="/orders" replace />;

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-bold">Payment</h1>
      <ul className="card space-y-2">
        {order.items.map(i => (
          <li key={i.product} className="flex justify-between">
            <span>{i.name} × {i.qty}</span><span>{formatPrice(i.price * i.qty)}</span>
          </li>
        ))}
        <li className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingCost)}</span></li>
        <li className="flex justify-between border-t pt-2 font-bold"><span>Total</span><span>{formatPrice(order.total)}</span></li>
      </ul>
      {stripePromise
        ? <Elements stripe={stripePromise}><PaymentForm order={order} /></Elements>
        : <p role="alert">Card payments are not set up on this copy. Your order is saved under Orders.</p>}
    </div>
  );
}
