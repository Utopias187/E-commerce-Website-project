import { useState } from 'react';
import ProductGrid from '../components/ProductGrid';

const SORTS = {
  default: () => 0,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

export default function HomePage({ products }) {
  const [sort, setSort] = useState('default');

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Products</h1>
        <label>
          Sort by{' '}
          <select className="rounded border bg-white p-2" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="default">Default</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>
      {products.length
        ? <ProductGrid products={products.toSorted(SORTS[sort])} />
        : <p>No products yet.</p>}
    </>
  );
}
