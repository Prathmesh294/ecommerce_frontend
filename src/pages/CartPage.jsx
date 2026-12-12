import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { formatPrice } from '../utils/format';
import { useNavigate } from 'react-router-dom';

const SHIPPING_THRESHOLD = 4000;

function CartItemRow({ item }) {
  const { updateQty, removeItem } = useCartStore();

  return (
    <div className="cart-item-row">
      <div className="cart-item-image">
        <img
          src={item.image}
          alt={item.name}
          onError={(e) => { e.currentTarget.src = `https://placehold.co/120x160/E8E4DC/928E85?text=IMG`; }}
        />
      </div>
      <div className="cart-item-details">
        <div className="cart-item-name">
          <Link to={`/product/${item.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            {item.name}
          </Link>
        </div>
        <div className="cart-item-variant">
          Size: {item.size} &nbsp;·&nbsp; Colour: {item.color}
        </div>
        <div style={{ fontWeight: 500, fontSize: 14, marginTop: 4 }}>{formatPrice(item.price)}</div>
        <div className="cart-item-footer">
          <div className="qty-selector" aria-label={`Quantity for ${item.name}`}>
            <button
              onClick={() => updateQty(item.key, Math.max(1, item.quantity - 1))}
              aria-label="Decrease quantity"
            >−</button>
            <span>{item.quantity}</span>
            <button
              onClick={() => updateQty(item.key, item.quantity + 1)}
              aria-label="Increase quantity"
            >+</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontWeight: 600 }}>{formatPrice(item.price * item.quantity)}</span>
            <button
              onClick={() => removeItem(item.key)}
              aria-label={`Remove ${item.name} from cart`}
              style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}
            >
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);
  const shippingFree = subtotal >= SHIPPING_THRESHOLD;
  const shipping = shippingFree ? 0 : 299;
  const total = subtotal + shipping;
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?returnUrl=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="empty-state-icon">
            <ShoppingBag size={56} />
          </div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet. Start exploring our collections.</p>
          <Link to="/shop" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="cart-layout">
        {/* Cart items */}
        <div>
          <div className="cart-header">
            <h1>Shopping Cart</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              {items.reduce((a, i) => a + i.quantity, 0)} items
            </p>
          </div>
          {items.map((item) => (
            <CartItemRow key={item.key} item={item} />
          ))}
          <div style={{ marginTop: 24 }}>
            <Link
              to="/shop"
              className="inline-flex"
              style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'underline' }}
            >
              <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} /> Continue Shopping
            </Link>
          </div>
        </div>

        {/* Summary */}
        <aside className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{shippingFree ? 'Free' : formatPrice(shipping)}</span>
          </div>
          {!shippingFree && (
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>
              Add {formatPrice(SHIPPING_THRESHOLD - subtotal)} more for free shipping.
            </p>
          )}
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <button
            className="btn btn-primary btn-full mt-24"
            onClick={handleCheckout}
            style={{ fontSize: 12, letterSpacing: 1.5 }}
          >
            {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}
          </button>

          {!isAuthenticated && (
            <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
              Sign in or create an account to continue to checkout.
            </p>
          )}

          <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 16 }}>
            Taxes calculated at checkout. Free returns within 30 days.
          </p>
        </aside>
      </div>
    </div>
  );
}

