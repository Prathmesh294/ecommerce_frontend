import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import ProductGrid from '../components/ProductGrid';
import { PRODUCTS, getNewArrivals, getFeaturedProducts, getBestsellers } from '../data/products';
import { formatPrice } from '../utils/format';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80';
const WOMEN_TILE = '/products/aura-blazer-1.jpg';
const MEN_TILE = '/products/linen-shirt-1.jpg';
const ACCESS_TILE = '/products/handbag-1.jpg';
const EDITORIAL_IMG = 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section className="newsletter">
      <div className="container">
        <h2>Stay in the Loop</h2>
        <p>New arrivals, exclusive offers, and style inspiration — delivered to your inbox.</p>
        {submitted ? (
          <p className="newsletter-success">
            ✓ You're subscribed. Welcome to VELORA.
          </p>
        ) : (
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email for newsletter"
            />
            <button type="submit">Subscribe</button>
          </form>
        )}
        {error && <p style={{ color: '#f87171', marginTop: 8, fontSize: 12 }}>{error}</p>}
      </div>
    </section>
  );
}

export default function HomePage() {
  const newArrivals = getNewArrivals().slice(0, 4);
  const featured = getFeaturedProducts().slice(0, 4);
  const bestsellers = getBestsellers().slice(0, 4);

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero" aria-label="Hero banner">
        <img src={HERO_IMAGE} alt="VELORA — Contemporary Fashion" />
        <div className="hero-content">
          <p className="hero-eyebrow">New Season, New Expression</p>
          <h1>Autumn &amp;<br />Winter 2025</h1>
          <p style={{ fontSize: '15px', maxWidth: 420, lineHeight: 1.8, marginBottom: 0, color: 'rgba(255,255,255,.85)' }}>
            Contemporary essentials crafted from the finest materials. Designed to last, made to be worn daily.
          </p>
          <div className="hero-cta">
            <Link to="/shop/women" className="btn btn-hero-primary">
              Shop Women
            </Link>
            <Link to="/shop/men" className="btn btn-hero-outline">
              Shop Men
            </Link>
          </div>
        </div>
      </section>

      {/* ── Category Tiles ── */}
      <section className="section-sm">
        <div className="container">
          <div className="category-tiles">
            <article className="category-tile" onClick={() => (window.location.href = '/shop/women')}>
              <img src={WOMEN_TILE} alt="Women's Collection" />
              <div className="category-tile-content">
                <p>Explore Now</p>
                <h3>Women</h3>
              </div>
            </article>
            <article className="category-tile" onClick={() => (window.location.href = '/shop/men')}>
              <img src={MEN_TILE} alt="Men's Collection" />
              <div className="category-tile-content">
                <p>Explore Now</p>
                <h3>Men</h3>
              </div>
            </article>
            <article className="category-tile" onClick={() => (window.location.href = '/shop')}>
              <img src={ACCESS_TILE} alt="Accessories" />
              <div className="category-tile-content">
                <p>Shop All</p>
                <h3>Accessories</h3>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className="section">
        <div className="container">
          <div className="flex-between mb-24">
            <div>
              <p style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>Fresh Drops</p>
              <h2>New Arrivals</h2>
            </div>
            <Link to="/shop/new-arrivals" className="inline-flex" style={{ fontSize: '12px', fontWeight: 500, textDecoration: 'underline' }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <ProductGrid products={newArrivals} />
        </div>
      </section>

      {/* ── Editorial Banner ── */}
      <section className="editorial">
        <div className="editorial-image">
          <img src={EDITORIAL_IMG} alt="VELORA Signature Collection" />
        </div>
        <div className="editorial-content">
          <p className="editorial-eyebrow">Signature Collection</p>
          <h2>Crafted with Intent</h2>
          <p>
            Every VELORA piece begins with a question: does this truly serve the person who wears it?
            We work with artisan mills across Europe and Japan to source materials that look better with age.
          </p>
          <Link to="/shop" className="btn btn-outline">
            Explore the Collection
          </Link>
        </div>
      </section>

      {/* ── Featured ── */}
      <section className="section">
        <div className="container">
          <div className="flex-between mb-24">
            <div>
              <p style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>Curated Picks</p>
              <h2>Featured Pieces</h2>
            </div>
            <Link to="/shop" className="inline-flex" style={{ fontSize: '12px', fontWeight: 500, textDecoration: 'underline' }}>
              Shop All <ArrowRight size={14} />
            </Link>
          </div>
          <ProductGrid products={featured} />
        </div>
      </section>

      {/* ── Brand Story ── */}
      <section className="section-sm" style={{ background: 'var(--bg-warm)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ maxWidth: 800, textAlign: 'center' }}>
          <p style={{ fontSize: '10px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16 }}>About VELORA</p>
          <h2 style={{ marginBottom: 20 }}>Fashion With a Point of View</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.9, marginBottom: 28 }}>
            VELORA was founded on the belief that contemporary fashion should be honest — in its materials,
            its labour practices, and its design intentions. We are a small team of designers and makers
            obsessed with getting the details right so you never have to think twice about what to wear.
          </p>
          <Link to="/shop" className="btn btn-outline">
            Our Collections <ChevronRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── Bestsellers ── */}
      <section className="section">
        <div className="container">
          <div className="flex-between mb-24">
            <div>
              <p style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>Customer Favourites</p>
              <h2>Bestsellers</h2>
            </div>
            <Link to="/shop" className="inline-flex" style={{ fontSize: '12px', fontWeight: 500, textDecoration: 'underline' }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <ProductGrid products={bestsellers} />
        </div>
      </section>

      {/* ── Newsletter ── */}
      <Newsletter />
    </>
  );
}

