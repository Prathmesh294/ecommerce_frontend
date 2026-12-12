import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, Truck, ChevronRight } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { formatPrice, generateOrderId, estimatedDelivery } from '../utils/format';

const STEPS = ['Contact', 'Address', 'Shipping', 'Payment', 'Review'];

const SHIPPING_OPTIONS = [
  { id: 'standard', name: 'Standard Delivery', eta: '5-7 business days', price: 299 },
  { id: 'express',  name: 'Express Delivery',  eta: '2-3 business days', price: 599 },
  { id: 'free',     name: 'Free Shipping',      eta: '7-10 business days', price: 0 },
];

function StepIndicator({ current }) {
  return (
    <div className="checkout-stepper" role="progressbar" aria-valuenow={current + 1} aria-valuemax={STEPS.length}>
      {STEPS.map((s, i) => (
        <div key={s} className={`stepper-step${i === current ? ' active' : i < current ? ' done' : ''}`}>
          {i < current ? <Check size={10} style={{ display: 'inline', marginRight: 4 }} /> : null}
          {s}
        </div>
      ))}
    </div>
  );
}

function Field({ label, id, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}

function Input({ id, ...props }) {
  return <input id={id} {...props} />;
}

// ── Step 0: Contact ──────────────────────────────────────────────────────────
function ContactStep({ data, setData, onNext }) {
  const [errors, setErrors] = useState({});
  const { user } = useAuthStore();

  const d = data.contact || { email: user?.email || '', phone: user?.phone || '' };

  const validate = () => {
    const e = {};
    if (!d.email) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.email = 'Enter a valid email.';
    if (!d.phone) e.phone = 'Phone is required.';
    return e;
  };

  const next = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setData((p) => ({ ...p, contact: d }));
    onNext();
  };

  const set = (f) => (ev) => {
    d[f] = ev.target.value;
    setErrors((prev) => ({ ...prev, [f]: '' }));
    setData((p) => ({ ...p, contact: { ...d } }));
  };

  return (
    <div>
      <h2>Contact Information</h2>
      <Field label="Email address" id="co-email" error={errors.email}>
        <Input id="co-email" type="email" defaultValue={d.email} onChange={set('email')} autoComplete="email" className={errors.email ? 'error' : ''} />
      </Field>
      <Field label="Phone number" id="co-phone" error={errors.phone}>
        <Input id="co-phone" type="tel" defaultValue={d.phone} onChange={set('phone')} autoComplete="tel" className={errors.phone ? 'error' : ''} placeholder="+91 98765 43210" />
      </Field>
      <div className="checkout-nav">
        <span />
        <button className="btn btn-primary" onClick={next}>
          Continue to Address <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Step 1: Address ──────────────────────────────────────────────────────────
function AddressStep({ data, setData, onNext, onBack }) {
  const { getFullAccount } = useAuthStore();
  const account = getFullAccount();
  const saved = account?.addresses || [];
  const [useNew, setUseNew] = useState(!saved.length);
  const [selectedId, setSelectedId] = useState(saved.find((a) => a.isDefault)?.id || saved[0]?.id || null);
  const [form, setForm] = useState(data.address || { fullName: '', phone: '', address: '', city: '', state: '', postalCode: '', country: 'India' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    const d = useNew ? form : (saved.find((a) => a.id === selectedId) || form);
    if (!d.fullName) e.fullName = 'Full name is required.';
    if (!d.address) e.address = 'Address is required.';
    if (!d.city) e.city = 'City is required.';
    if (!d.state) e.state = 'State is required.';
    if (!d.postalCode) e.postalCode = 'Postal code is required.';
    return e;
  };

  const next = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const addr = useNew ? form : (saved.find((a) => a.id === selectedId) || form);
    setData((p) => ({ ...p, address: addr }));
    onNext();
  };

  const set = (f) => (ev) => {
    setForm((prev) => ({ ...prev, [f]: ev.target.value }));
    setErrors((prev) => ({ ...prev, [f]: '' }));
  };

  return (
    <div>
      <h2>Delivery Address</h2>

      {saved.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <button className={`btn btn-sm${!useNew ? ' btn-primary' : ' btn-outline'}`} onClick={() => setUseNew(false)}>Saved addresses</button>
            <button className={`btn btn-sm${useNew ? ' btn-primary' : ' btn-outline'}`} onClick={() => setUseNew(true)}>New address</button>
          </div>
          {!useNew && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {saved.map((a) => (
                <label
                  key={a.id}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 16px', border: `1px solid ${selectedId === a.id ? 'var(--text)' : 'var(--border)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer', background: selectedId === a.id ? 'var(--bg-alt)' : 'transparent' }}
                >
                  <input type="radio" name="addr" checked={selectedId === a.id} onChange={() => setSelectedId(a.id)} style={{ marginTop: 2, accentColor: 'var(--text)' }} />
                  <div style={{ fontSize: 13 }}>
                    <div style={{ fontWeight: 600 }}>{a.fullName} {a.isDefault && <span style={{ fontSize: 10, background: 'var(--text)', color: '#fff', padding: '1px 6px', borderRadius: 10, marginLeft: 6 }}>Default</span>}</div>
                    <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>{a.address}, {a.city}, {a.state} {a.postalCode}</div>
                    <div style={{ color: 'var(--text-muted)' }}>{a.phone}</div>
                  </div>
                </label>
              ))}
            </div>
          )}
        </>
      )}

      {(useNew || !saved.length) && (
        <div>
          <div className="grid-2">
            <Field label="Full name" id="addr-name" error={errors.fullName}>
              <Input id="addr-name" type="text" value={form.fullName} onChange={set('fullName')} className={errors.fullName ? 'error' : ''} autoComplete="name" />
            </Field>
            <Field label="Phone number" id="addr-phone" error={errors.phone}>
              <Input id="addr-phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            </Field>
          </div>
          <Field label="Address" id="addr-addr" error={errors.address}>
            <Input id="addr-addr" type="text" value={form.address} onChange={set('address')} className={errors.address ? 'error' : ''} autoComplete="street-address" placeholder="Street address, apartment, etc." />
          </Field>
          <div className="grid-2">
            <Field label="City" id="addr-city" error={errors.city}>
              <Input id="addr-city" type="text" value={form.city} onChange={set('city')} className={errors.city ? 'error' : ''} autoComplete="address-level2" />
            </Field>
            <Field label="State" id="addr-state" error={errors.state}>
              <Input id="addr-state" type="text" value={form.state} onChange={set('state')} className={errors.state ? 'error' : ''} autoComplete="address-level1" />
            </Field>
          </div>
          <div className="grid-2">
            <Field label="Postal code" id="addr-postal" error={errors.postalCode}>
              <Input id="addr-postal" type="text" value={form.postalCode} onChange={set('postalCode')} className={errors.postalCode ? 'error' : ''} autoComplete="postal-code" />
            </Field>
            <Field label="Country" id="addr-country">
              <select id="addr-country" value={form.country} onChange={set('country')}>
                <option>India</option>
                <option>United States</option>
                <option>United Kingdom</option>
                <option>Canada</option>
                <option>Australia</option>
              </select>
            </Field>
          </div>
        </div>
      )}

      <div className="checkout-nav">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-primary" onClick={next}>
          Continue to Shipping <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Step 2: Shipping ─────────────────────────────────────────────────────────
function ShippingStep({ data, setData, onNext, onBack }) {
  const [selected, setSelected] = useState(data.shipping?.id || 'standard');

  const next = () => {
    const opt = SHIPPING_OPTIONS.find((o) => o.id === selected);
    setData((p) => ({ ...p, shipping: opt }));
    onNext();
  };

  return (
    <div>
      <h2>Shipping Method</h2>
      {SHIPPING_OPTIONS.map((opt) => (
        <label key={opt.id} className={`shipping-option${selected === opt.id ? ' selected' : ''}`}>
          <input
            type="radio"
            name="shipping"
            value={opt.id}
            checked={selected === opt.id}
            onChange={() => setSelected(opt.id)}
          />
          <div className="shipping-option-info">
            <div className="shipping-option-name">{opt.name}</div>
            <div className="shipping-option-eta"><Truck size={12} style={{ display: 'inline', marginRight: 4 }} />{opt.eta}</div>
          </div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>
            {opt.price === 0 ? 'Free' : formatPrice(opt.price)}
          </div>
        </label>
      ))}
      <div className="checkout-nav">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-primary" onClick={next}>
          Continue to Payment <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Step 3: Payment ──────────────────────────────────────────────────────────
function PaymentStep({ data, setData, onNext, onBack }) {
  const [method, setMethod] = useState(data.payment?.method || 'cod');

  const next = () => {
    setData((p) => ({ ...p, payment: { method } }));
    onNext();
  };

  return (
    <div>
      <h2>Payment Method</h2>
      <div className="notice-box">
        ⚠ <strong>Demo only</strong> — No real payments are processed. Do not enter real card details.
      </div>

      <label className={`payment-option${method === 'cod' ? ' selected' : ''}`}>
        <input type="radio" name="payment" value="cod" checked={method === 'cod'} onChange={() => setMethod('cod')} />
        <div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>Cash on Delivery</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Pay when your order arrives.</div>
        </div>
      </label>

      <label className={`payment-option${method === 'card' ? ' selected' : ''}`}>
        <input type="radio" name="payment" value="card" checked={method === 'card'} onChange={() => setMethod('card')} />
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CreditCard size={16} /> Credit / Debit Card <span className="demo-label">(simulated)</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Securely pay with your card.</div>
        </div>
      </label>

      {method === 'card' && (
        <div className="payment-card-fields">
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, fontStyle: 'italic' }}>
            This is a simulated card payment field. Enter any values — no real card data is collected or transmitted.
          </p>
          <div className="field">
            <label>Card number</label>
            <input type="text" placeholder="4242 4242 4242 4242" maxLength={19} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Expiry</label>
              <input type="text" placeholder="MM / YY" maxLength={7} />
            </div>
            <div className="field">
              <label>CVV</label>
              <input type="text" placeholder="•••" maxLength={4} />
            </div>
          </div>
          <div className="field">
            <label>Name on card</label>
            <input type="text" placeholder="Your name" />
          </div>
        </div>
      )}

      <div className="checkout-nav">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-primary" onClick={next}>
          Review Order <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Step 4: Review ───────────────────────────────────────────────────────────
function ReviewStep({ data, items, onBack, onPlaceOrder, placing }) {
  const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);
  const shipping = data.shipping?.price ?? 299;
  const total = subtotal + shipping;
  const addr = data.address;
  const pay = data.payment?.method === 'cod' ? 'Cash on Delivery' : 'Credit/Debit Card (simulated)';

  return (
    <div>
      <h2>Review Your Order</h2>

      {/* Items */}
      <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: 24 }}>
        {items.map((item) => (
          <div key={item.key} style={{ display: 'flex', gap: 14, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
            <img src={item.image} alt={item.name} style={{ width: 54, height: 68, objectFit: 'cover' }} onError={(e) => { e.currentTarget.src = 'https://placehold.co/60x76/E8E4DC/928E85?text=IMG'; }} />
            <div style={{ flex: 1, fontSize: 13 }}>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
              <div style={{ color: 'var(--text-muted)' }}>Size: {item.size} · Colour: {item.color} · Qty: {item.quantity}</div>
            </div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{formatPrice(item.price * item.quantity)}</div>
          </div>
        ))}
      </div>

      {/* Summary rows */}
      <div style={{ background: 'var(--bg-alt)', padding: '20px 24px', borderRadius: 'var(--radius-md)', marginBottom: 24, fontSize: 13 }}>
        {[
          ['Delivery address', addr ? `${addr.fullName}, ${addr.address}, ${addr.city}, ${addr.state} ${addr.postalCode}, ${addr.country}` : '—'],
          ['Shipping', data.shipping?.name || '—'],
          ['Payment', pay],
          ['Subtotal', formatPrice(subtotal)],
          ['Shipping cost', shipping === 0 ? 'Free' : formatPrice(shipping)],
        ].map(([k, v]) => (
          <div key={k} className="order-card-row" style={{ padding: '8px 0' }}>
            <span style={{ color: 'var(--text-muted)' }}>{k}</span>
            <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{v}</span>
          </div>
        ))}
        <div className="order-card-row" style={{ padding: '12px 0 0', borderTop: '1px solid var(--border)', marginTop: 4 }}>
          <span style={{ fontWeight: 700 }}>Total</span>
          <span style={{ fontWeight: 700, fontSize: 16 }}>{formatPrice(total)}</span>
        </div>
      </div>

      <div className="checkout-nav">
        <button className="btn btn-ghost" onClick={onBack} disabled={placing}>← Back</button>
        <button className="btn btn-primary btn-lg" onClick={onPlaceOrder} disabled={placing}>
          {placing ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Placing Order…</> : 'Place Order'}
        </button>
      </div>
    </div>
  );
}

// ── Order summary sidebar ────────────────────────────────────────────────────
function OrderSidebar({ items, shipping }) {
  const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);
  const shippingCost = shipping?.price ?? 299;
  const total = subtotal + shippingCost;

  return (
    <aside className="cart-summary" style={{ position: 'sticky', top: 'calc(var(--header-h) + 20px)' }}>
      <h3>Order Summary</h3>
      <div style={{ maxHeight: 240, overflowY: 'auto', marginBottom: 16 }}>
        {items.map((item) => (
          <div key={item.key} style={{ display: 'flex', gap: 12, marginBottom: 14, alignItems: 'center' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img src={item.image} alt={item.name} style={{ width: 48, height: 60, objectFit: 'cover' }} onError={(e) => { e.currentTarget.src = 'https://placehold.co/48x60/E8E4DC/928E85?text=IMG'; }} />
              <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--text)', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>
                {item.quantity}
              </span>
            </div>
            <div style={{ flex: 1, fontSize: 12 }}>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
              <div style={{ color: 'var(--text-muted)' }}>{item.size} · {item.color}</div>
            </div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{formatPrice(item.price * item.quantity)}</div>
          </div>
        ))}
      </div>
      <hr className="divider" />
      <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
      <div className="summary-row"><span>Shipping</span><span>{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span></div>
      <div className="summary-row total"><span>Total</span><span>{formatPrice(total)}</span></div>
    </aside>
  );
}

// ── Main Checkout ────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const { saveOrder } = useAuthStore();
  const navigate = useNavigate();

  const placeOrder = async () => {
    if (placing || placed) return;
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 1000));

    const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);
    const shippingCost = data.shipping?.price ?? 299;
    const total = subtotal + shippingCost;
    const orderId = generateOrderId();

    const order = {
      id: orderId,
      date: new Date().toISOString(),
      status: 'Processing',
      items: [...items],
      address: data.address,
      shipping: data.shipping,
      payment: data.payment,
      subtotal,
      shippingCost,
      total,
      estimatedDelivery: estimatedDelivery(data.shipping?.id || 'standard'),
    };

    saveOrder(order);
    clearCart();
    setPlaced(true);
    setPlacing(false);
    navigate(`/order-success/${orderId}`, { replace: true });
  };

  const steps = [
    <ContactStep key={0} data={data} setData={setData} onNext={() => setStep(1)} />,
    <AddressStep key={1} data={data} setData={setData} onNext={() => setStep(2)} onBack={() => setStep(0)} />,
    <ShippingStep key={2} data={data} setData={setData} onNext={() => setStep(3)} onBack={() => setStep(1)} />,
    <PaymentStep key={3} data={data} setData={setData} onNext={() => setStep(4)} onBack={() => setStep(2)} />,
    <ReviewStep key={4} data={data} items={items} onBack={() => setStep(3)} onPlaceOrder={placeOrder} placing={placing} />,
  ];

  if (items.length === 0 && !placed) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container">
      <div className="checkout-layout">
        <div>
          <StepIndicator current={step} />
          <div className="checkout-section">{steps[step]}</div>
        </div>
        <OrderSidebar items={items} shipping={data.shipping} />
      </div>
    </div>
  );
}

