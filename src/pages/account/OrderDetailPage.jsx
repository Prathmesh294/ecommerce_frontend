import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { formatPrice, formatDate } from '../../utils/format';

function StatusBadge({ status }) {
  const cls = { Processing: 'status-processing', Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled' }[status] || 'status-processing';
  return <span className={`order-status-badge ${cls}`}>{status}</span>;
}

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { getOrder } = useAuthStore();
  const order = getOrder(orderId);

  if (!order) {
    return <Navigate to="/account/orders" replace />;
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <Link to="/account/orders" className="inline-flex" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', gap: 6, marginBottom: 16, display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={14} /> Back to Orders
        </Link>
        <div className="flex-between">
          <div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>Order #{order.id}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Placed on {formatDate(order.date)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="notice-box" style={{ marginBottom: 24 }}>
        ⚠ <em>Demo order — status is simulated and does not represent real shipping.</em>
      </div>

      {/* Items */}
      <div className="order-card" style={{ background: 'var(--bg-alt)', padding: 24, borderRadius: 'var(--radius-md)', marginBottom: 24 }}>
        <h4 style={{ marginBottom: 16, fontFamily: 'Inter', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Items</h4>
        {order.items.map((item) => (
          <div key={item.key} className="order-item-row">
            <img src={item.image} alt={item.name} className="order-item-thumb"
              onError={(e) => { e.currentTarget.src = 'https://placehold.co/64x80/E8E4DC/928E85?text=IMG'; }} />
            <div style={{ flex: 1 }}>
              <Link to={`/product/${item.slug}`} style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', textDecoration: 'none' }}>{item.name}</Link>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Size: {item.size} · Colour: {item.color} · Qty: {item.quantity}
              </div>
              <div style={{ fontSize: 13, fontWeight: 500, marginTop: 4 }}>{formatPrice(item.price)} each</div>
            </div>
            <div style={{ fontWeight: 700 }}>{formatPrice(item.price * item.quantity)}</div>
          </div>
        ))}

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</span></div>
          <div className="summary-row total"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </div>

      {/* Details grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {order.address && (
          <div className="order-card" style={{ background: 'var(--bg-alt)', padding: 20, borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ marginBottom: 12, fontFamily: 'Inter', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Delivery Address</h4>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.8 }}>
              {order.address.fullName}<br />
              {order.address.address}<br />
              {order.address.city}, {order.address.state} {order.address.postalCode}<br />
              {order.address.country}<br />
              {order.address.phone}
            </p>
          </div>
        )}
        <div className="order-card" style={{ background: 'var(--bg-alt)', padding: 20, borderRadius: 'var(--radius-md)' }}>
          <h4 style={{ marginBottom: 12, fontFamily: 'Inter', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Order Info</h4>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 2 }}>
            <div><strong>Shipping:</strong> {order.shipping?.name}</div>
            <div><strong>Payment:</strong> {order.payment?.method === 'cod' ? 'Cash on Delivery' : 'Card (simulated)'}</div>
            <div><strong>Est. Delivery:</strong> {order.estimatedDelivery}</div>
            <div><strong>Status:</strong> <StatusBadge status={order.status} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

