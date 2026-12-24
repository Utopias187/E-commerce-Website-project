import { SHIPPING_COST, formatPrice } from '../utils/money';

const Row = ({ label, amount, bold }) => (
  <div className={`flex justify-between ${bold ? 'border-t pt-2 text-lg font-bold' : ''}`}>
    <dt>{label}</dt><dd>{formatPrice(amount)}</dd>
  </div>
);

export default function OrderSummary({ subtotal, children }) {
  return (
    <section aria-label="Order summary" className="card ml-auto w-full max-w-sm space-y-4">
      <dl className="space-y-2">
        <Row label="Subtotal" amount={subtotal} />
        <Row label="Shipping" amount={SHIPPING_COST} />
        <Row label="Total" amount={subtotal + SHIPPING_COST} bold />
      </dl>
      {children}
    </section>
  );
}
