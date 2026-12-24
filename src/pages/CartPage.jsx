import { Link } from 'react-router';
import OrderSummary from '../components/OrderSummary';
import ProductImage from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/money';

function CartLine({ product, qty }) {
  const { setQty, remove } = useCart();
  return (
    <li className="card flex flex-wrap items-center gap-4">
      <ProductImage product={product} className="h-16 w-16" />
      <div className="flex-1">
        <h2 className="font-semibold">{product.name}</h2>
        <p>{formatPrice(product.price)}</p>
      </div>
      <div className="flex items-center gap-3">
        <button className="rounded border px-3 py-1" disabled={qty <= 1}
                aria-label={`One fewer ${product.name}`} onClick={() => setQty(product._id, qty - 1)}>−</button>
        <span>{qty}</span>
        <button className="rounded border px-3 py-1" disabled={qty >= product.stock}
                aria-label={`One more ${product.name}`} onClick={() => setQty(product._id, qty + 1)}>+</button>
      </div>
      <button className="error underline" aria-label={`Remove ${product.name}`}
              onClick={() => remove(product._id)}>Remove</button>
    </li>
  );
}

export default function CartPage() {
  const { items, total } = useCart();

  if (!items.length)
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Link to="/" className="link">Continue shopping</Link>
      </div>
    );

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Shopping cart</h1>
      <ul className="mb-8 space-y-4">
        {items.map(i => <CartLine key={i.product._id} {...i} />)}
      </ul>
      <OrderSummary subtotal={total}>
        <Link to="/checkout" className="btn w-full">Go to checkout</Link>
      </OrderSummary>
    </>
  );
}
