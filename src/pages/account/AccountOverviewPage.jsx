import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { formatPrice, formatDate } from '../../utils/format';
import { Package, MapPin, Heart, User } from 'lucide-react';

function StatusBadge({ status }) {
  const cls = { Processing: 'status-processing', Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled' }[status] || 'status-processing';
  return <span className={`order-status-badge ${cls}`}>{status}</span>;
}

export default function AccountOverviewPage() {
  const { user, getOrders, getFullAccount } = useAuthStore();
  const { ids } = useWishlistStore();
  const orders = getOrders();
  const account = getFullAccount();
  const recentOrders = orders.slice(0, 3);
  const defaultAddress = account?.addresses?.find((a) => a.isDefault) || account?.addresses?.[0];

  return (
    <div>
      <div className="account-section-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p>Manage your orders, profile, and preferences.</p>
      </div>

      {/* Stats */}
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value">{orders.length}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{ids.length}</div>
          <div className="stat-label">Wishlist Items</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{account?.addresses?.length || 0}</div>
          <div className="stat-label">Saved Addresses</div>
        </div>
      </div>

      {/* Quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 40 }}>
        {[
          { to: '/account/profile', icon: <User size={20} />, label: 'Edit Profile', desc: 'Update your name, email & phone' },
          { to: '/account/addresses', icon: <MapPin size={20} />, label: 'Manage Addresses', desc: 'Add or update delivery addresses' },
          { to: '/account/orders', icon: <Package size={20} />, label: 'Order History', desc: 'View all your past orders' },
          { to: '/wishlist', icon: <Heart size={20} />, label: 'Wishlist', desc: `${ids.length} saved items` },
        ].map(({ to, icon, label, desc }) => (
          <Link key={to} to={to} style={{ display: 'flex', gap: 16, padding: '20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', textDecoration: 'none', color: 'var(--text)', transition: 'border-color 0.2s', alignItems: 'flex-start' }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--text)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            <div style={{ color: 'var(--text-muted)' }}>{icon}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{desc}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <h3 style={{ marginBottom: 16, fontFamily: 'Inter', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>Recent Orders</h3>
      {recentOrders.length === 0 ? (
        <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '40px 24px', textAlign: 'center' }}>
          <Package size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p style={{ color: 'var(--text-muted)' }}>You haven't placed any orders yet.</p>
          <Link to="/shop" className="btn btn-primary mt-16">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {recentOrders.map((order) => (
            <div key={order.id} className="order-list-card">
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>#{order.id}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{formatDate(order.date)} · {order.items.length} item{order.items.length !== 1 ? 's' : ''}</div>
                <StatusBadge status={order.status} />
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{formatPrice(order.total)}</div>
                <Link to={`/account/orders/${order.id}`} className="btn btn-outline btn-sm">View Details</Link>
              </div>
            </div>
          ))}
          {orders.length > 3 && (
            <Link to="/account/orders" style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', display: 'block', marginTop: 8, textDecoration: 'underline' }}>
              View all {orders.length} orders
            </Link>
          )}
        </div>
      )}

      {/* Default address */}
      {defaultAddress && (
        <div style={{ marginTop: 40 }}>
          <h3 style={{ marginBottom: 16, fontFamily: 'Inter', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>Default Delivery Address</h3>
          <div className="address-card default">
            <div style={{ fontSize: 13, lineHeight: 1.8 }}>
              <strong>{defaultAddress.fullName}</strong><br />
              {defaultAddress.address}<br />
              {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}<br />
              {defaultAddress.country}<br />
              {defaultAddress.phone}
            </div>
            <Link to="/account/addresses" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', marginTop: 12 }}>Manage</Link>
          </div>
        </div>
      )}
    </div>
  );
}
