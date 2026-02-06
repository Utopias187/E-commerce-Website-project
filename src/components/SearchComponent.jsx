import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import debounce from 'lodash/debounce';
import '../assets/styles/SearchComponent.css';

export default function SearchComponent({ allProducts = [] }) {
  const [query, setQuery]               = useState('');
  const [suggestions, setSuggestions]   = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [show, setShow]                 = useState(false);
  const navigate  = useNavigate();
  const inputRef  = useRef(null);

  /* ── 1.  Load history once ───────────────────────────── */
  useEffect(() => {
    setSearchHistory(JSON.parse(localStorage.getItem('searchHistory')) || []);
  }, []);

  /* ── 2.  Stable copy of products to avoid every‑render diff ─ */
  const productList = useMemo(() => allProducts, [allProducts]);

  /* ── 3.  Debounced suggestion generator ─────────────────── */
  useEffect(() => {
    if (!query.trim()) { setSuggestions([]); return; }

    const run = debounce(() => {
      const list = productList
        .filter(p =>
          p.title.toLowerCase().includes(query.toLowerCase()) ||
          (p.category && p.category.toLowerCase().includes(query.toLowerCase()))
        )
        .slice(0, 5);
      setSuggestions(list);
    }, 300);

    run();
    return () => run.cancel();
  }, [query, productList]);

  /* ── 4.  Submit search ─────────────────────────────────── */
  const executeSearch = term => {
    if (!term.trim()) return;
    const updated = [ term, ...searchHistory.filter(t => t.toLowerCase() !== term.toLowerCase()) ].slice(0,5);
    setSearchHistory(updated);
    localStorage.setItem('searchHistory', JSON.stringify(updated));
    navigate(`/search?q=${encodeURIComponent(term)}`);
    setShow(false);
  };

  /* ── 5.  Handlers ─────────────────────────────────────── */
  const handleSubmit = e => { e.preventDefault(); executeSearch(query); };
  const clearInput   = () => { setQuery(''); setSuggestions([]); inputRef.current.focus(); };

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-wrapper">
          <input
            ref={inputRef}
            type="text"
            value={query}
            placeholder="Search products..."
            className="search-input"
            onFocus={() => setShow(true)}
            onChange={e => { setQuery(e.target.value); setShow(true); }}
          />
          {query && (
            <button type="button" onClick={clearInput}
                    className="clear-search-button" aria-label="Clear search">
              &times;
            </button>
          )}
        </div>
        <button type="submit" className="search-submit-button">Search</button>
      </form>

      {show && (
        <div className="suggestions-dropdown">
          {/* suggestions */}
          {query && suggestions.length > 0 && (
            <section className="suggestions-section">
              <h4 className="suggestions-header">Products</h4>
              {suggestions.map(p => (
                <div key={p.id} className="suggestion-item"
                     onClick={() => { navigate(`/product/${p.id}`); setShow(false);} }>
                  {p.title}
                  {p.category && <span className="suggestion-category">{p.category}</span>}
                </div>
              ))}
            </section>
          )}

          {/* history */}
          {searchHistory.length > 0 && (
            <section className="suggestions-section">
              <h4 className="suggestions-header">Recent Searches</h4>
              {searchHistory.map((t,i) => (
                <div key={i} className="suggestion-item history-item"
                     onClick={() => executeSearch(t)}>
                  {t}
                  <button className="remove-history-item"
                          onClick={e => { e.stopPropagation();
                            const upd = searchHistory.filter((_,idx)=>idx!==i);
                            setSearchHistory(upd);
                            localStorage.setItem('searchHistory', JSON.stringify(upd)); }}>
                    &times;
                  </button>
                </div>
              ))}
            </section>
          )}

          {/* no results */}
          {query && suggestions.length === 0 && (
            <div className="suggestion-item no-results">
              No products found for “{query}”
            </div>
          )}
        </div>
      )}
    </div>
  );
}
