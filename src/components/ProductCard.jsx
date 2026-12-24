import { Link } from 'react-router';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/money';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const soldOut = product.stock < 1;

  return (
    <article className="card flex flex-col gap-3">
      <Link to={`/product/${product._id}`} className="space-y-2">
        <ProductImage product={product} className="h-40 w-full" />
        <h3 className="font-semibold">{product.name}</h3>
        <p>{formatPrice(product.price)}</p>
      </Link>
      <button className="btn mt-auto" disabled={soldOut} onClick={() => add(product)}
              aria-label={soldOut ? undefined : `Add ${product.name} to cart`}>
        {soldOut ? 'Out of stock' : 'Add to cart'}
      </button>
    </article>
  );
}
