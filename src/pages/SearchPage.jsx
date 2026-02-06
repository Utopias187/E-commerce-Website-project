import { useLocation } from 'react-router-dom';

function SearchPage({ products }) {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(query.toLowerCase()) ||
    (product.category && product.category.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="search-results-page">
      <h2>Search Results for "{query}"</h2>
      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map(product => (
            <div key={product.id} className="product-card">
              <img src={product.image} alt={product.title} />
              <h3>{product.title}</h3>
              <p>${product.price.toFixed(2)}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-results-message">No products found matching your search.</p>
      )}
    </div>
  );
}

export default SearchPage;