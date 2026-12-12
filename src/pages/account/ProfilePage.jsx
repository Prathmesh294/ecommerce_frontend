import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (f) => (e) => {
    setForm((prev) => ({ ...prev, [f]: e.target.value }));
    setErrors((prev) => ({ ...prev, [f]: '' }));
    setSuccess(false);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    updateProfile({ name: form.name.trim(), phone: form.phone.trim() });
    setLoading(false);
    setSuccess(true);
  };

  return (
    <div>
      <div className="account-section-header">
        <h1>Edit Profile</h1>
        <p>Update your personal information.</p>
      </div>

      {success && (
        <div className="notice-box" style={{ background: '#d4edda', borderColor: '#c3e6cb', color: '#155724', marginBottom: 24 }}>
          ✓ Profile updated successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ maxWidth: 480 }}>
        <div className="field">
          <label htmlFor="pf-name">Full name</label>
          <input id="pf-name" type="text" value={form.name} onChange={set('name')} className={errors.name ? 'error' : ''} autoComplete="name" />
          {errors.name && <p className="error-msg">{errors.name}</p>}
        </div>

        <div className="field">
          <label htmlFor="pf-email">Email address</label>
          <input id="pf-email" type="email" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Email cannot be changed in demo mode.</p>
        </div>

        <div className="field">
          <label htmlFor="pf-phone">Phone number</label>
          <input id="pf-phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+91 98765 43210" />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

