import { useParams, Link, Navigate } from 'react-router-dom';
import { CheckCircle, Package } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { formatPrice, formatDate } from '../utils/format';

function StatusBadge({ status }) {
  const cls = {
    Processing: 'status-processing',
    Shipped: 'status-shipped',
    Delivered: 'status-delivered',
    Cancelled: 'status-cancelled',
  }[status] || 'status-processing';
  return <span className={`order-status-badge ${cls}`}>{status}</span>;
}

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const { getOrder } = useAuthStore();
  const order = getOrder(orderId);

  if (!order) {
    return <Navigate to="/account/orders" replace />;
  }

  return (
    <div className="order-success">
      <div className="order-success-icon">
        <CheckCircle size={64} color="var(--success)" />
      </div>
      <h1>Order Confirmed!</h1>
      <p className="sub">
        Thank you for your purchase. Your order has been received and is being processed.
      </p>

      {/* Order card */}
      <div className="order-card">
        <div className="flex-between mb-16">
          <h3 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '1rem' }}>Order #{order.id}</h3>
          <StatusBadge status={order.status} />
        </div>

        {[
          ['Order date', formatDate(order.date)],
          ['Estimated delivery', order.estimatedDelivery],
          ['Shipping method', order.shipping?.name],
          ['Payment', order.payment?.method === 'cod' ? 'Cash on Delivery' : 'Card (simulated)'],
        ].map(([k, v]) => (
          <div key={k} className="order-card-row">
            <span>{k}</span>
            <span style={{ fontWeight: 500 }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Delivery address */}
      {order.address && (
        <div className="order-card">
          <h4 style={{ marginBottom: 12, fontFamily: 'Inter', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Delivery Address</h4>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {order.address.fullName}<br />
            {order.address.address}<br />
            {order.address.city}, {order.address.state} {order.address.postalCode}<br />
            {order.address.country}
          </p>
        </div>
      )}

      {/* Items */}
      <div className="order-card">
        <h4 style={{ marginBottom: 16, fontFamily: 'Inter', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Items Ordered</h4>
        {order.items.map((item) => (
          <div key={item.key} className="order-item-row">
            <img
              src={item.image}
              alt={item.name}
              className="order-item-thumb"
              onError={(e) => { e.currentTarget.src = 'https://placehold.co/64x80/E8E4DC/928E85?text=IMG'; }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Size: {item.size} · Colour: {item.color} · Qty: {item.quantity}
              </div>
            </div>
            <div style={{ fontWeight: 600 }}>{formatPrice(item.price * item.quantity)}</div>
          </div>
        ))}

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</span></div>
          <div className="summary-row total"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </div>

      <p style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 24 }}>
        ⚠ This is a demo order. No real purchase was made. Status shown is simulated.
      </p>

      <div className="order-success-actions">
        <Link to="/account/orders" className="btn btn-outline">
          <Package size={14} /> View All Orders
        </Link>
        <Link to="/shop" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

