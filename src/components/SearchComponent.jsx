import { useState } from 'react';
import { useNavigate } from 'react-router';
import { matchProducts } from '../utils/search';

const MAX_SUGGESTIONS = 5;

export default function SearchComponent({ products }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const suggestions = matchProducts(products, query).slice(0, MAX_SUGGESTIONS);

  const search = e => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
  };

  return (
    <form role="search" onSubmit={search} className="order-last flex w-full min-w-0 gap-2 sm:order-none sm:w-auto sm:max-w-md sm:flex-1">
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        list="product-suggestions"
        className="field min-w-0 text-gray-900"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <datalist id="product-suggestions">
        {suggestions.map(p => <option key={p._id} value={p.name} />)}
      </datalist>
      <button className="btn">Search</button>
    </form>
  );
}
