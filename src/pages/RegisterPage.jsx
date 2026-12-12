import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const AUTH_IMAGE = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80';

function PasswordStrength({ password }) {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Special character', ok: /[^a-zA-Z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const colors = ['#E53E3E', '#DD6B20', '#D69E2E', '#38A169'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
        {[0,1,2,3].map((i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < score ? colors[score - 1] : 'var(--border)', transition: 'background 0.3s' }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: score > 0 ? colors[score - 1] : 'var(--text-muted)' }}>
          {score > 0 ? labels[score - 1] : ''}
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          {checks.map((c) => (
            <span key={c.label} style={{ fontSize: 10, color: c.ok ? 'var(--success)' : 'var(--text-light)' }}>
              {c.ok ? '✓' : '·'} {c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || '/account';

  if (isAuthenticated) {
    navigate(returnUrl, { replace: true });
    return null;
  }

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required.';
    if (!form.email) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match.';
    if (!form.terms) e.terms = 'You must accept the terms to continue.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const result = register(form.name.trim(), form.email.trim().toLowerCase(), form.password);
    setLoading(false);
    if (result.success) {
      navigate(returnUrl, { replace: true });
    } else {
      setServerError(result.error);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-image">
        <img src={AUTH_IMAGE} alt="VELORA fashion editorial" />
      </div>
      <div className="auth-form-side">
        <div className="auth-form-inner">
          <Link to="/" className="logo" style={{ display: 'block', marginBottom: 32, letterSpacing: 5, fontSize: 20 }}>
            VELORA
          </Link>
          <h1>Create Account</h1>
          <p className="auth-subtitle">Join VELORA and enjoy a personalised shopping experience.</p>

          <div className="auth-notice">
            <em style={{ fontSize: 11 }}>⚠ Demo only — accounts are stored in your browser (localStorage). Not real authentication.</em>
          </div>

          {serverError && (
            <div className="auth-notice" style={{ background: '#fce8e6', borderColor: '#f5c6c2', color: 'var(--danger)', marginTop: 16 }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="reg-name">Full name</label>
              <input id="reg-name" type="text" value={form.name} onChange={set('name')} className={errors.name ? 'error' : ''} autoComplete="name" placeholder="Your full name" />
              {errors.name && <p className="error-msg">{errors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email address</label>
              <input id="reg-email" type="email" value={form.email} onChange={set('email')} className={errors.email ? 'error' : ''} autoComplete="email" placeholder="you@example.com" />
              {errors.email && <p className="error-msg">{errors.email}</p>}
            </div>

            <div className="field field-password">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                className={errors.password ? 'error' : ''}
                autoComplete="new-password"
                placeholder="Create a password"
              />
              <button type="button" className="toggle-pw" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              {errors.password && <p className="error-msg">{errors.password}</p>}
              <PasswordStrength password={form.password} />
            </div>

            <div className="field">
              <label htmlFor="reg-confirm">Confirm password</label>
              <input id="reg-confirm" type="password" value={form.confirm} onChange={set('confirm')} className={errors.confirm ? 'error' : ''} autoComplete="new-password" placeholder="Repeat your password" />
              {errors.confirm && <p className="error-msg">{errors.confirm}</p>}
            </div>

            <div className="field" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <input
                id="reg-terms"
                type="checkbox"
                checked={form.terms}
                onChange={set('terms')}
                style={{ marginTop: 3, width: 16, height: 16, accentColor: 'var(--text)', flexShrink: 0 }}
              />
              <label htmlFor="reg-terms" style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0, cursor: 'pointer' }}>
                I agree to the <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'var(--text)', textDecoration: 'underline' }}>Terms of Service</a>{' '}
                and <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'var(--text)', textDecoration: 'underline' }}>Privacy Policy</a>.
              </label>
            </div>
            {errors.terms && <p className="error-msg" style={{ marginTop: -12, marginBottom: 12 }}>{errors.terms}</p>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Creating account…</> : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{' '}
            <Link to={`/login${returnUrl !== '/account' ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ''}`}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

