import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search } from 'lucide-react';
import { PRODUCTS } from '../data/products';

export default function SearchOverlay({ onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const results = query.trim().length > 1
    ? PRODUCTS.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
        );
      }).slice(0, 6)
    : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  return (
    <div className="search-overlay" role="dialog" aria-label="Search products" aria-modal="true">
      <button className="search-overlay-close btn-icon" onClick={onClose} aria-label="Close search">
        <X size={24} />
      </button>
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '600px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search VELORA…"
            style={{ paddingLeft: '32px' }}
            aria-label="Search query"
          />
        </div>
      </form>

      {results.length > 0 && (
        <div style={{ width: '100%', maxWidth: '600px', marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {results.map((p) => (
            <button
              key={p.id}
              onClick={() => { navigate(`/product/${p.slug}`); onClose(); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '12px 16px', textAlign: 'left',
                background: 'rgba(0,0,0,.04)', border: 'none',
                borderRadius: 'var(--radius)', cursor: 'pointer',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,.08)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,.04)')}
            >
              <img
                src={p.images[0]}
                alt={p.name}
                style={{ width: 40, height: 52, objectFit: 'cover', borderRadius: 'var(--radius)', flexShrink: 0 }}
              />
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px' }}>{p.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{p.gender} · {p.category}</div>
              </div>
            </button>
          ))}
          <button
            onClick={() => { navigate(`/search?q=${encodeURIComponent(query.trim())}`); onClose(); }}
            style={{ marginTop: '8px', padding: '12px', fontSize: '12px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          >
            See all results for "{query}"
          </button>
        </div>
      )}

      {query.trim().length > 1 && results.length === 0 && (
        <p style={{ marginTop: '32px', color: 'var(--text-muted)', fontSize: '14px' }}>
          No products found for "{query}"
        </p>
      )}
    </div>
  );
}

