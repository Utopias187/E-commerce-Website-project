// client/src/pages/ProductPage.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';

export default function ProductPage() {
  const { id } = useParams();
  const { add } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  /* 1️⃣  Fetch product from your Express API */
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        setError('Failed to load product');
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading)         return <p className="p-8">Loading…</p>;
  if (error || !product) return <p className="p-8 text-red-600">{error || 'Product not found'}</p>;

  const outOfStock = product.stock === 0;

  return (
    <div className="max-w-4xl mx-auto p-8 grid md:grid-cols-2 gap-8">
      {/* image */}
      <div className="border p-4 rounded">
        <img
          src={product.images?.[0] || '/placeholder.png'}
          alt={product.name}
          className="w-full h-80 object-contain"
        />
      </div>

      {/* info */}
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-gray-600">{product.category}</p>
        <p className="text-xl font-semibold">${product.price.toFixed(2)}</p>

        <p className="text-sm text-gray-700">{product.description}</p>

        {/* stock badge */}
        <p className={`font-medium ${outOfStock ? 'text-red-600':'text-green-600'}`}>
          {outOfStock ? 'Out of stock' : `In stock: ${product.stock}`}
        </p>

        <button
          disabled={outOfStock}
          onClick={() => add(product)}
          className={`bg-blue-600 text-white px-4 py-2 rounded
                     ${outOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {outOfStock ? 'Unavailable' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
