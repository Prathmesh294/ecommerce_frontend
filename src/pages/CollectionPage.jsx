import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import ProductGrid from '../components/ProductGrid';

const ROUTE_CONFIG = {
  shop:         { title: 'All Products',      filter: () => true },
  men:          { title: "Men's Collection",  filter: (p) => p.gender === 'Men' },
  women:        { title: "Women's Collection", filter: (p) => p.gender === 'Women' },
  'new-arrivals': { title: 'New Arrivals',    filter: (p) => p.isNew },
  sale:         { title: 'Sale',              filter: (p) => p.isSale },
};

const ALL_CATEGORIES = [...new Set(PRODUCTS.map((p) => p.category))].sort();
const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '36', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
const UNIQUE_SIZES = [...new Set(ALL_SIZES)];
const ALL_COLORS = [...new Set(PRODUCTS.flatMap((p) => p.colors.map((c) => c.name)))].sort();

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="filter-section">
      <button className="filter-section-title" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && children}
    </div>
  );
}

function FilterPanel({ filters, onChange, onClear }) {
  const { categories, sizes, colors, priceRange } = filters;

  const toggle = (field, value) => {
    const current = filters[field];
    if (current.includes(value)) {
      onChange({ [field]: current.filter((v) => v !== value) });
    } else {
      onChange({ [field]: [...current, value] });
    }
  };

  return (
    <aside className="filter-panel" aria-label="Product filters">
      <div className="flex-between mb-16">
        <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>Filters</span>
        {(categories.length || sizes.length || colors.length) ? (
          <button onClick={onClear} style={{ fontSize: '11px', color: 'var(--text-muted)', textDecoration: 'underline' }}>
            Clear all
          </button>
        ) : null}
      </div>

      <FilterSection title="Category">
        <div className="filter-options">
          {ALL_CATEGORIES.map((cat) => (
            <label key={cat} className="filter-option">
              <input
                type="checkbox"
                checked={categories.includes(cat)}
                onChange={() => toggle('categories', cat)}
              />
              {cat}
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Size">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {UNIQUE_SIZES.map((s) => (
            <button
              key={s}
              className={`size-btn${sizes.includes(s) ? ' selected' : ''}`}
              style={{ minWidth: 40, height: 36, fontSize: 11 }}
              onClick={() => toggle('sizes', s)}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Colour">
        <div className="filter-colors">
          {ALL_COLORS.map((color) => {
            const productColor = PRODUCTS.flatMap((p) => p.colors).find((c) => c.name === color);
            return (
              <button
                key={color}
                className={`filter-color-swatch${colors.includes(color) ? ' selected' : ''}`}
                style={{ background: productColor?.hex || '#ccc' }}
                onClick={() => toggle('colors', color)}
                aria-label={color}
                title={color}
              />
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Price">
        <div className="filter-options">
          {[
            { label: 'Under ₹3,000', value: '0-3000' },
            { label: '₹3,000 – ₹6,000', value: '3000-6000' },
            { label: '₹6,000 – ₹10,000', value: '6000-10000' },
            { label: 'Over ₹10,000', value: '10000-999999' },
          ].map(({ label, value }) => (
            <label key={value} className="filter-option">
              <input
                type="radio"
                name="priceRange"
                checked={priceRange === value}
                onChange={() => onChange({ priceRange: priceRange === value ? '' : value })}
              />
              {label}
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Availability">
        <div className="filter-options">
          <label className="filter-option">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={() => onChange({ inStockOnly: !filters.inStockOnly })}
            />
            In stock only
          </label>
        </div>
      </FilterSection>
    </aside>
  );
}

export default function CollectionPage() {
  const { category } = useParams(); // undefined for /shop
  const routeKey = category || 'shop';
  const config = ROUTE_CONFIG[routeKey] || ROUTE_CONFIG.shop;

  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState('featured');
  const [filters, setFilters] = useState({
    categories: [],
    sizes: [],
    colors: [],
    priceRange: '',
    inStockOnly: false,
  });
  const [visibleCount, setVisibleCount] = useState(12);

  const handleFilterChange = (updates) => setFilters((f) => ({ ...f, ...updates }));
  const clearFilters = () =>
    setFilters({ categories: [], sizes: [], colors: [], priceRange: '', inStockOnly: false });

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter(config.filter);

    if (filters.categories.length) {
      list = list.filter((p) => filters.categories.includes(p.category));
    }
    if (filters.sizes.length) {
      list = list.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));
    }
    if (filters.colors.length) {
      list = list.filter((p) => p.colors.some((c) => filters.colors.includes(c.name)));
    }
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      list = list.filter((p) => p.price >= min && p.price <= max);
    }
    if (filters.inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    switch (sort) {
      case 'price-asc':  return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc': return [...list].sort((a, b) => b.price - a.price);
      case 'newest':     return [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      case 'rating':     return [...list].sort((a, b) => b.rating - a.rating);
      default:           return list; // featured order
    }
  }, [filters, sort, config]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const activeFilterCount =
    filters.categories.length + filters.sizes.length + filters.colors.length +
    (filters.priceRange ? 1 : 0) + (filters.inStockOnly ? 1 : 0);

  return (
    <div className="container">
      {/* Header */}
      <header className="collection-header">
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 6 }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>Home</Link>
          {' / '}
          <span>{config.title}</span>
        </div>
        <h1>{config.title}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{filtered.length} products</p>
      </header>

      {/* Toolbar */}
      <div className="collection-toolbar">
        <div className="collection-toolbar-left">
          <button
            className="filter-toggle"
            onClick={() => setShowFilters(true)}
            aria-label="Open filters"
          >
            <SlidersHorizontal size={14} />
            Filters
            {activeFilterCount > 0 && (
              <span style={{ background: 'var(--text)', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>
                {activeFilterCount}
              </span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'underline' }}>
              Clear filters
            </button>
          )}
        </div>
        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort products"
        >
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Best Rated</option>
        </select>
      </div>

      {/* Layout: sidebar + grid */}
      <div className="collection-layout">
        {/* Desktop filter sidebar (hidden on mobile via CSS) */}
        <FilterPanel filters={filters} onChange={handleFilterChange} onClear={clearFilters} />

        {/* Product grid */}
        <div>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No products match your filters</h3>
              <p>Try adjusting or clearing your filters.</p>
              <button className="btn btn-outline mt-16" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <ProductGrid products={visible} />
              {hasMore && (
                <div style={{ textAlign: 'center', marginTop: 48 }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => setVisibleCount((n) => n + 12)}
                  >
                    Load More ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <>
          <div className="filter-drawer-overlay" onClick={() => setShowFilters(false)} aria-hidden="true" />
          <div className="filter-drawer" role="dialog" aria-label="Product filters" aria-modal="true">
            <div className="filter-drawer-header">
              <span style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </span>
              <button onClick={() => setShowFilters(false)} aria-label="Close filters">
                <X size={20} />
              </button>
            </div>
            <FilterPanel filters={filters} onChange={handleFilterChange} onClear={clearFilters} />
            <div style={{ marginTop: 24 }}>
              <button className="btn btn-primary btn-full" onClick={() => setShowFilters(false)}>
                Show {filtered.length} products
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

