import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { formatPrice, formatDate } from '../../utils/format';

function StatusBadge({ status }) {
  const cls = { Processing: 'status-processing', Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled' }[status] || 'status-processing';
  return <span className={`order-status-badge ${cls}`}>{status}</span>;
}

export default function OrdersPage() {
  const { getOrders } = useAuthStore();
  const orders = getOrders();

  return (
    <div>
      <div className="account-section-header">
        <h1>Order History</h1>
        <p>View and manage all your past orders.</p>
      </div>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
          <Package size={48} style={{ margin: '0 auto 20px', opacity: 0.3 }} />
          <h3 style={{ marginBottom: 8 }}>No orders yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>You haven't placed any orders. Start shopping!</p>
          <Link to="/shop" className="btn btn-primary">Browse Products</Link>
        </div>
      ) : (
        <>
          <div className="notice-box" style={{ marginBottom: 24, fontSize: 11 }}>
            ⚠ <em>Demo mode — order statuses are simulated and do not reflect real shipping.</em>
          </div>
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-list-card">
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{formatDate(order.date)}</div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>#{order.id}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''} · {order.shipping?.name}
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>{formatPrice(order.total)}</div>
                  <Link to={`/account/orders/${order.id}`} className="btn btn-outline btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

