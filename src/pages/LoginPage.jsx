import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const AUTH_IMAGE = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=900&q=80';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const { login, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || '/account';

  // Already logged in
  if (isAuthenticated) {
    navigate(returnUrl, { replace: true });
    return null;
  }

  const validate = () => {
    const e = {};
    if (!email) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Please enter a valid email.';
    if (!password) e.password = 'Password is required.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    // Simulate async
    await new Promise((r) => setTimeout(r, 600));
    const result = login(email, password);
    setLoading(false);
    if (result.success) {
      navigate(returnUrl, { replace: true });
    } else {
      setServerError(result.error);
    }
  };

  const isCheckoutReturn = returnUrl.includes('/checkout');

  return (
    <div className="auth-layout">
      <div className="auth-image">
        <img src={AUTH_IMAGE} alt="VELORA fashion editorial" />
      </div>
      <div className="auth-form-side">
        <div className="auth-form-inner">
          <Link to="/" className="logo" style={{ display: 'block', marginBottom: 40, letterSpacing: 5, fontSize: 20 }}>
            VELORA
          </Link>
          <h1>Welcome back</h1>
          <p className="auth-subtitle">Sign in to your VELORA account to continue.</p>

          {isCheckoutReturn && (
            <div className="auth-notice">
              Sign in or create an account to continue to checkout. Your cart is saved and ready.
            </div>
          )}

          {/* Demo credentials hint */}
          <div className="auth-notice" style={{ marginBottom: 24 }}>
            <strong>Demo account:</strong> demo@velora.com / Demo@1234
            <br />
            <em style={{ fontSize: 11 }}>⚠ This is a client-side demo — not real authentication.</em>
          </div>

          {serverError && (
            <div className="auth-notice" style={{ background: '#fce8e6', borderColor: '#f5c6c2', color: 'var(--danger)', marginBottom: 20 }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={errors.email ? 'error' : ''}
                autoComplete="email"
                placeholder="you@example.com"
              />
              {errors.email && <p className="error-msg">{errors.email}</p>}
            </div>

            <div className="field field-password">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={errors.password ? 'error' : ''}
                autoComplete="current-password"
                placeholder="Your password"
              />
              <button
                type="button"
                className="toggle-pw"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              {errors.password && <p className="error-msg">{errors.password}</p>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
              <Link to="/forgot-password" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account?{' '}
            <Link to={`/register${returnUrl !== '/account' ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ''}`}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

