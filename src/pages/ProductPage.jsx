import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import api, { errorMessage } from '../api';
import ProductImage from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/money';

export default function ProductPage() {
  const { id } = useParams();
  const { add } = useCart();
  const [state, setState] = useState({ id: null });

  useEffect(() => {
    let current = true; // ignore a slow answer for a product the visitor has left
    api.get(`/api/products/${id}`)
      .then(res => current && setState({ id, product: res.data }))
      .catch(err => current && setState({ id, error: errorMessage(err, 'Could not load this product') }));
    return () => { current = false; };
  }, [id]);

  if (state.id !== id) return <p>Loading…</p>;
  if (state.error) return <p role="alert" className="error">{state.error}</p>;

  const { product } = state;
  const soldOut = product.stock < 1;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="card"><ProductImage product={product} className="h-80 w-full" /></div>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-gray-600">{product.category}</p>
        <p className="text-xl font-semibold">{formatPrice(product.price)}</p>
        <p>{product.description}</p>
        <p className={soldOut ? 'error' : 'text-green-800'}>
          {soldOut ? 'Out of stock' : `In stock: ${product.stock}`}
        </p>
        <button className="btn" disabled={soldOut} onClick={() => add(product)}>
          {soldOut ? 'Unavailable' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
