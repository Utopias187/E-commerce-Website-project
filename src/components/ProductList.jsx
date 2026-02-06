import { useState, useEffect, useCallback, useMemo } from 'react';
import ProductCard from './ProductCard';
import { FaTh, FaList, FaSort } from 'react-icons/fa';

const ProductList = ({ products }) => {
  // State management
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortOption, setSortOption] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 12;

  // Sort products
  const sortedProducts = useMemo(() => {
    const productsCopy = [...products];
    switch (sortOption) {
      case 'price-asc':
        return productsCopy.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return productsCopy.sort((a, b) => b.price - a.price);
      case 'rating':
        return productsCopy.sort((a, b) => b.rating - a.rating);
      default:
        return productsCopy;
    }
  }, [products, sortOption]);

  // Pagination logic
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedProducts, currentPage]);

  // Infinite scroll implementation
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop !== 
        document.documentElement.offsetHeight || 
        loading
      ) return;
      
      if (currentPage * itemsPerPage < sortedProducts.length) {
        setLoading(true);
        setTimeout(() => {
          setCurrentPage(prev => prev + 1);
          setLoading(false);
        }, 500);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage, sortedProducts, loading]);

  // View mode toggle
  const toggleViewMode = () => {
    setViewMode(prev => prev === 'grid' ? 'list' : 'grid');
  };

  // Reset to first page when sorting changes
  useEffect(() => {
    setCurrentPage(1);
  }, [sortOption]);

  return (
    <div className="product-list-container">
      {/* Controls */}
      <div className="product-controls">
        <div className="view-toggle" onClick={toggleViewMode}>
          {viewMode === 'grid' ? <FaList /> : <FaTh />}
          <span>{viewMode === 'grid' ? 'List View' : 'Grid View'}</span>
        </div>
        
        <div className="sort-dropdown">
          <FaSort />
          <select 
            value={sortOption} 
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="default">Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid/List */}
      <div className={`product-${viewMode}`}>
        {paginatedProducts.map(product => (
          <ProductCard 
            key={product.id} 
            product={product} 
            viewMode={viewMode}
          />
        ))}
      </div>

      {/* Loading indicator */}
      {loading && <div className="loading-indicator">Loading more products...</div>}

      {/* Pagination (alternative to infinite scroll) */}
      <div className="pagination">
        {Array.from({ length: Math.ceil(sortedProducts.length / itemsPerPage) }).map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={currentPage === i + 1 ? 'active' : ''}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductList;