import { useSearchParams } from 'react-router';
import ProductGrid from '../components/ProductGrid';
import { matchProducts } from '../utils/search';

export default function SearchResults({ products }) {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const found = matchProducts(products, query);

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Results for “{query}”</h1>
      {found.length ? <ProductGrid products={found} /> : <p>No products match your search.</p>}
    </>
  );
}
