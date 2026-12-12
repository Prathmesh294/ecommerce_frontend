import { Link, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { formatPrice } from '../utils/format';
import { useWishlistStore } from '../store/wishlistStore';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { toggle, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product.id);
  };

  return (
    <article className="product-card" onClick={() => navigate(`/product/${product.slug}`)}>
      <div className="product-card-image">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = `https://placehold.co/600x800/E8E4DC/928E85?text=${encodeURIComponent(product.name)}`;
          }}
        />
        <div className="product-card-badges">
          {product.isNew && <span className="badge badge-new">New</span>}
          {product.isSale && <span className="badge badge-sale">Sale</span>}
        </div>
        <button
          className={`product-card-wishlist${wishlisted ? ' wishlisted' : ''}`}
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card-category">{product.gender} · {product.category}</div>
      <div className="product-card-name">{product.name}</div>
      <div className="product-card-price">
        <span>{formatPrice(product.price)}</span>
        {product.originalPrice && <del>{formatPrice(product.originalPrice)}</del>}
      </div>
    </article>
  );
}

