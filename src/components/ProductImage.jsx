const PLACEHOLDER = '/img/placeholder.svg';

export default function ProductImage({ product, className = '' }) {
  return (
    <img
      src={product.images?.[0] || PLACEHOLDER}
      alt={product.name}
      className={`object-contain ${className}`}
      onError={e => { if (!e.target.src.endsWith(PLACEHOLDER)) e.target.src = PLACEHOLDER; }}
    />
  );
}
