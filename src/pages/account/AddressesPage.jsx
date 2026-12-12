import { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

function AddressForm({ initial = {}, onSave, onCancel }) {
  const [form, setForm] = useState({
    fullName: '', phone: '', address: '', city: '',
    state: '', postalCode: '', country: 'India', isDefault: false,
    ...initial,
  });
  const [errors, setErrors] = useState({});

  const set = (f) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [f]: value }));
    setErrors((prev) => ({ ...prev, [f]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Required';
    if (!form.address.trim()) e.address = 'Required';
    if (!form.city.trim()) e.city = 'Required';
    if (!form.state.trim()) e.state = 'Required';
    if (!form.postalCode.trim()) e.postalCode = 'Required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ background: 'var(--bg-alt)', padding: 24, borderRadius: 'var(--radius-md)', marginBottom: 24 }}>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="af-name">Full name *</label>
          <input id="af-name" type="text" value={form.fullName} onChange={set('fullName')} className={errors.fullName ? 'error' : ''} autoComplete="name" />
          {errors.fullName && <p className="error-msg">{errors.fullName}</p>}
        </div>
        <div className="field">
          <label htmlFor="af-phone">Phone</label>
          <input id="af-phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="af-addr">Address *</label>
        <input id="af-addr" type="text" value={form.address} onChange={set('address')} className={errors.address ? 'error' : ''} autoComplete="street-address" />
        {errors.address && <p className="error-msg">{errors.address}</p>}
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="af-city">City *</label>
          <input id="af-city" type="text" value={form.city} onChange={set('city')} className={errors.city ? 'error' : ''} />
          {errors.city && <p className="error-msg">{errors.city}</p>}
        </div>
        <div className="field">
          <label htmlFor="af-state">State *</label>
          <input id="af-state" type="text" value={form.state} onChange={set('state')} className={errors.state ? 'error' : ''} />
          {errors.state && <p className="error-msg">{errors.state}</p>}
        </div>
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="af-postal">Postal code *</label>
          <input id="af-postal" type="text" value={form.postalCode} onChange={set('postalCode')} className={errors.postalCode ? 'error' : ''} />
          {errors.postalCode && <p className="error-msg">{errors.postalCode}</p>}
        </div>
        <div className="field">
          <label htmlFor="af-country">Country</label>
          <select id="af-country" value={form.country} onChange={set('country')}>
            <option>India</option>
            <option>United States</option>
            <option>United Kingdom</option>
            <option>Canada</option>
            <option>Australia</option>
          </select>
        </div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, cursor: 'pointer', marginBottom: 20 }}>
        <input type="checkbox" checked={form.isDefault} onChange={set('isDefault')} style={{ width: 16, height: 16, accentColor: 'var(--text)' }} />
        Set as default address
      </label>
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="btn btn-primary btn-sm">Save Address</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 380, padding: 32 }} role="dialog" aria-modal="true">
        <h3 style={{ marginBottom: 12 }}>Confirm deletion</h3>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary btn-sm" style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function AddressesPage() {
  const { getFullAccount, addAddress, updateAddress, deleteAddress } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const account = getFullAccount();
  const addresses = account?.addresses || [];

  const handleAdd = (form) => {
    addAddress(form);
    setShowForm(false);
  };

  const handleUpdate = (form) => {
    updateAddress(editingId, form);
    setEditingId(null);
  };

  const handleDelete = () => {
    deleteAddress(deletingId);
    setDeletingId(null);
  };

  return (
    <div>
      <div className="account-section-header">
        <div className="flex-between">
          <div>
            <h1>Saved Addresses</h1>
            <p>Manage your delivery addresses.</p>
          </div>
          {!showForm && !editingId && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
              <Plus size={14} /> Add New Address
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <AddressForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      {addresses.length === 0 && !showForm ? (
        <div style={{ textAlign: 'center', padding: '48px 24px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>You haven't saved any addresses yet.</p>
          <button className="btn btn-outline" onClick={() => setShowForm(true)}>
            <Plus size={14} /> Add an Address
          </button>
        </div>
      ) : (
        <div className="address-grid">
          {addresses.map((addr) => (
            <div key={addr.id}>
              {editingId === addr.id ? (
                <AddressForm initial={addr} onSave={handleUpdate} onCancel={() => setEditingId(null)} />
              ) : (
                <div className={`address-card${addr.isDefault ? ' default' : ''}`}>
                  {addr.isDefault && <span className="default-badge">Default</span>}
                  <div style={{ fontSize: 13, lineHeight: 1.9 }}>
                    <strong>{addr.fullName}</strong><br />
                    {addr.address}<br />
                    {addr.city}, {addr.state} {addr.postalCode}<br />
                    {addr.country}<br />
                    {addr.phone}
                  </div>
                  <div className="address-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => setEditingId(addr.id)}>
                      <Edit2 size={12} /> Edit
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setDeletingId(addr.id)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {deletingId && (
        <ConfirmDialog
          message="Are you sure you want to delete this address? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  );
}

