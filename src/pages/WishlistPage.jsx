import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';
import { PRODUCTS } from '../data/products';
import { formatPrice } from '../utils/format';

export default function WishlistPage() {
  const { ids, remove } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);

  const wishlistProducts = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  const moveToCart = (product) => {
    addItem(product, product.colors[0].name, product.sizes[0], 1);
    remove(product.id);
  };

  if (wishlistProducts.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="empty-state-icon">
            <Heart size={56} />
          </div>
          <h2>Your wishlist is empty</h2>
          <p>Save items you love by clicking the heart icon on any product.</p>
          <Link to="/shop" className="btn btn-primary">
            Discover Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-title">
        <h1>Wishlist</h1>
        <p style={{ color: 'var(--text-muted)' }}>{wishlistProducts.length} saved items</p>
      </div>

      <div className="product-grid">
        {wishlistProducts.map((product) => (
          <article key={product.id} className="product-card" style={{ cursor: 'default' }}>
            <div className="product-card-image" style={{ cursor: 'pointer' }} onClick={() => (window.location.href = `/product/${product.slug}`)}>
              <img
                src={product.images[0]}
                alt={product.name}
                loading="lazy"
                onError={(e) => { e.currentTarget.src = `https://placehold.co/600x800/E8E4DC/928E85?text=${encodeURIComponent(product.name)}`; }}
              />
              {product.isNew && <span className="badge badge-new" style={{ position: 'absolute', top: 10, left: 10 }}>New</span>}
              {product.isSale && <span className="badge badge-sale" style={{ position: 'absolute', top: product.isNew ? 32 : 10, left: 10 }}>Sale</span>}
            </div>
            <div className="product-card-category">{product.gender} · {product.category}</div>
            <Link to={`/product/${product.slug}`} className="product-card-name" style={{ textDecoration: 'none', display: 'block', marginBottom: 4 }}>
              {product.name}
            </Link>
            <div className="product-card-price" style={{ marginBottom: 12 }}>
              <span>{formatPrice(product.price)}</span>
              {product.originalPrice && <del>{formatPrice(product.originalPrice)}</del>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-primary btn-sm"
                style={{ flex: 1, gap: 6 }}
                onClick={() => moveToCart(product)}
              >
                <ShoppingBag size={13} /> Add to Cart
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => remove(product.id)}
                aria-label={`Remove ${product.name} from wishlist`}
              >
                <Heart size={13} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

