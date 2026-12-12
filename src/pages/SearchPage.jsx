import { useSearchParams, Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const results = query.trim().length > 0
    ? PRODUCTS.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
        );
      })
    : [];

  return (
    <div className="container">
      <div className="page-title">
        <h1>
          {query ? `Results for "${query}"` : 'Search'}
        </h1>
        {query && (
          <p style={{ color: 'var(--text-muted)' }}>
            {results.length} product{results.length !== 1 ? 's' : ''} found
          </p>
        )}
      </div>

      {!query && (
        <div className="empty-state">
          <Search size={48} className="empty-state-icon" />
          <h2>What are you looking for?</h2>
          <p>Use the search bar above to find products by name, category, or style.</p>
        </div>
      )}

      {query && results.length === 0 && (
        <div className="empty-state">
          <Search size={48} className="empty-state-icon" />
          <h2>No results found</h2>
          <p>We couldn't find any products matching "{query}". Try a different search term.</p>
          <Link to="/shop" className="btn btn-primary mt-24">
            Browse All Products
          </Link>
        </div>
      )}

      {results.length > 0 && <ProductGrid products={results} />}
    </div>
  );
}

