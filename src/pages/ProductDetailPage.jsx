import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, Star, Truck, RotateCcw, Shield, ChevronDown, ChevronUp, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProductBySlug, getRelatedProducts } from '../data/products';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { formatPrice, discountPercent } from '../utils/format';
import ProductGrid from '../components/ProductGrid';
import Toast from '../components/Toast';

function Accordion({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="accordion">
      {items.map((item, i) => (
        <div key={i} className="accordion-item">
          <button
            className="accordion-trigger"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            {item.title}
            {open === i ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {open === i && (
            <div className="accordion-content">
              {item.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Lightbox({ images, current, onClose, onPrev, onNext }) {
  return (
    <div className="lightbox-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Image lightbox">
      <button className="lightbox-close btn-icon" onClick={onClose} aria-label="Close lightbox">
        <X size={24} />
      </button>
      <img
        src={images[current]}
        alt={`Product image ${current + 1}`}
        className="lightbox-img"
        onClick={(e) => e.stopPropagation()}
      />
      {images.length > 1 && (
        <>
          <button
            className="lightbox-prev"
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            aria-label="Previous image"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            className="lightbox-next"
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            aria-label="Next image"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}
    </div>
  );
}

function SizeGuideModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Size guide">
        <button className="modal-close btn-icon" onClick={onClose} aria-label="Close size guide">
          <X size={20} />
        </button>
        <h3 style={{ marginBottom: 20 }}>Size Guide</h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
          All measurements are in centimetres (cm). Sizes may vary slightly by style.
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Size', 'Chest', 'Waist', 'Hip'].map((h) => (
                <th key={h} style={{ padding: '8px', textAlign: 'left', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ['XS', '80-84', '60-64', '86-90'],
              ['S', '84-88', '64-68', '90-94'],
              ['M', '88-92', '68-72', '94-98'],
              ['L', '92-96', '72-76', '98-102'],
              ['XL', '96-100', '76-80', '102-106'],
            ].map(([size, chest, waist, hip]) => (
              <tr key={size} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 8px', fontWeight: 600 }}>{size}</td>
                <td style={{ padding: '10px 8px' }}>{chest}</td>
                <td style={{ padding: '10px 8px' }}>{waist}</td>
                <td style={{ padding: '10px 8px' }}>{hip}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 16 }}>
          If you are between sizes, we recommend sizing up for a more relaxed fit.
        </p>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const product = getProductBySlug(slug);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [lightbox, setLightbox] = useState(false);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [toast, setToast] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [colorError, setColorError] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const wishlisted = product ? isWishlisted(product.id) : false;

  if (!product) {
    return (
      <div className="container">
        <div className="not-found" style={{ padding: '100px 24px' }}>
          <h2>Product Not Found</h2>
          <p>The product you're looking for doesn't exist or has been removed.</p>
          <Link to="/shop" className="btn btn-primary mt-24">
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const related = getRelatedProducts(product);
  const discount = discountPercent(product.price, product.originalPrice);
  const stars = Math.round(product.rating);

  const handleAddToCart = () => {
    let hasError = false;
    if (!selectedSize && product.sizes.length > 1) {
      setSizeError(true);
      hasError = true;
    }
    if (!selectedColor && product.colors.length > 1) {
      setColorError(true);
      hasError = true;
    }
    if (hasError) return;

    const size = selectedSize || product.sizes[0];
    const color = selectedColor || product.colors[0].name;
    addItem(product, color, size, quantity);
    setToast({ message: `${product.name} added to cart`, type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const accordionItems = [
    {
      title: 'Product Details',
      content: (
        <div>
          <p><strong>SKU:</strong> {product.sku}</p>
          <p><strong>Material:</strong> {product.material}</p>
          <p><strong>Category:</strong> {product.category}</p>
          <div className="tags-row mt-8">
            {product.tags.map((t) => <span key={t} className="tag">{t}</span>)}
          </div>
        </div>
      ),
    },
    {
      title: 'Shipping & Returns',
      content: (
        <div>
          <p>Free standard delivery on orders over ₹4,000. Orders dispatched within 1-2 business days.</p>
          <p className="mt-8">Easy returns within 30 days of delivery. Items must be unworn and in original packaging.</p>
        </div>
      ),
    },
    {
      title: 'Care Instructions',
      content: <p>{product.care}</p>,
    },
  ];

  return (
    <div className="container">
      <div className="product-detail">
        {/* Gallery */}
        <div className="product-gallery">
          <div className="gallery-main" onClick={() => setLightbox(true)}>
            <img
              src={product.images[selectedImage]}
              alt={`${product.name} — image ${selectedImage + 1}`}
              onError={(e) => {
                e.currentTarget.src = `https://placehold.co/600x800/E8E4DC/928E85?text=${encodeURIComponent(product.name)}`;
              }}
            />
            <button
              style={{ position: 'absolute', bottom: 12, right: 12, background: 'rgba(255,255,255,.85)', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              aria-label="Zoom image"
            >
              <ZoomIn size={16} />
            </button>
          </div>
          <div className="gallery-thumbs">
            {product.images.map((img, i) => (
              <button
                key={i}
                className={`gallery-thumb${selectedImage === i ? ' active' : ''}`}
                onClick={() => setSelectedImage(i)}
                aria-label={`View image ${i + 1}`}
              >
                <img
                  src={img}
                  alt={`${product.name} thumbnail ${i + 1}`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = `https://placehold.co/200x260/E8E4DC/928E85?text=IMG`;
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="product-info">
          {/* Breadcrumb */}
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to={`/shop/${product.gender.toLowerCase()}`}>{product.gender}</Link>
            <span>/</span>
            <span>{product.name}</span>
          </nav>

          <div className="product-info-header">
            <h1>{product.name}</h1>
            <div className="rating-row">
              <span className="stars" aria-label={`${product.rating} out of 5 stars`}>
                {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
              </span>
              <span>{product.rating} ({product.reviewCount} reviews)</span>
              <span style={{ fontSize: '10px', color: 'var(--text-light)', fontStyle: 'italic' }}>— demo ratings</span>
            </div>
          </div>

          <div className="price-row">
            <span>{formatPrice(product.price)}</span>
            {product.originalPrice && <del>{formatPrice(product.originalPrice)}</del>}
            {discount > 0 && <span className="discount-tag">{discount}% off</span>}
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.8 }}>
            {product.description}
          </p>

          {/* Color */}
          <div className="option-section">
            <div className="option-label">
              Colour
              {selectedColor && <span>— {selectedColor}</span>}
            </div>
            <div className="color-options">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  className={`color-btn${selectedColor === c.name ? ' selected' : ''}`}
                  style={{ background: c.hex }}
                  onClick={() => { setSelectedColor(c.name); setColorError(false); }}
                  aria-label={c.name}
                  title={c.name}
                />
              ))}
            </div>
            {colorError && <p className="error-msg mt-8">Please select a colour.</p>}
          </div>

          {/* Size */}
          <div className="option-section">
            <div className="option-label" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                Size
                {selectedSize && <span style={{ fontWeight: 400, fontSize: 12, letterSpacing: 0, textTransform: 'none', color: 'var(--text-muted)' }}>— {selectedSize}</span>}
              </span>
              <button
                onClick={() => setSizeGuide(true)}
                style={{ fontSize: '11px', fontWeight: 400, color: 'var(--text-muted)', textDecoration: 'underline', textTransform: 'none', letterSpacing: 0 }}
              >
                Size Guide
              </button>
            </div>
            <div className="size-options">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  className={`size-btn${selectedSize === s ? ' selected' : ''}`}
                  onClick={() => { setSelectedSize(s); setSizeError(false); }}
                  aria-pressed={selectedSize === s}
                >
                  {s}
                </button>
              ))}
            </div>
            {sizeError && <p className="error-msg mt-8">Please select a size.</p>}
          </div>

          {/* Stock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, fontSize: 13 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: product.inStock ? '#2E7D32' : '#C0392B', display: 'inline-block' }} />
            <span style={{ color: product.inStock ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>
              {product.inStock ? 'In Stock — Ships in 1-2 days' : 'Out of Stock'}
            </span>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="add-to-cart-row">
            <div className="qty-selector" aria-label="Quantity selector">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >−</button>
              <span aria-live="polite">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >+</button>
            </div>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={handleAddToCart}
              disabled={!product.inStock}
            >
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button
              className="header-icon-btn"
              onClick={() => toggle(product.id)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', width: 48, height: 48 }}
            >
              <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} color={wishlisted ? 'var(--danger)' : 'var(--text)'} />
            </button>
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 20, padding: '16px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
            {[
              { icon: <Truck size={16} />, text: 'Free shipping on orders over ₹4,000' },
              { icon: <RotateCcw size={16} />, text: '30-day easy returns' },
              { icon: <Shield size={16} />, text: 'Secure checkout' },
            ].map(({ icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--text-muted)', flex: 1 }}>
                {icon} {text}
              </div>
            ))}
          </div>

          {/* Accordion */}
          <Accordion items={accordionItems} />
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="section">
          <h2 style={{ marginBottom: 32 }}>You May Also Like</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Lightbox */}
      {lightbox && (
        <Lightbox
          images={product.images}
          current={selectedImage}
          onClose={() => setLightbox(false)}
          onPrev={() => setSelectedImage((i) => (i - 1 + product.images.length) % product.images.length)}
          onNext={() => setSelectedImage((i) => (i + 1) % product.images.length)}
        />
      )}

      {/* Size guide modal */}
      {sizeGuide && <SizeGuideModal onClose={() => setSizeGuide(false)} />}

      {/* Toast */}
      {toast && <Toast message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}

