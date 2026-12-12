import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const AUTH_IMAGE = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError('Email is required.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return; }
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  };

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

          {submitted ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CheckCircle size={48} style={{ margin: '0 auto 20px', color: 'var(--success)' }} />
              <h2 style={{ marginBottom: 12 }}>Check your inbox</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>
                We've simulated sending a password reset link to <strong>{email}</strong>.
              </p>
              <div className="auth-notice mt-16">
                ⚠ <em>Demo mode: No actual email is sent. This is a simulated response.</em>
              </div>
              <Link to="/login" className="btn btn-primary btn-full" style={{ marginTop: 28 }}>
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1>Reset Password</h1>
              <p className="auth-subtitle">
                Enter your email address and we'll send you a link to reset your password.
              </p>
              <div className="auth-notice">
                ⚠ <em>Demo mode — no real email will be sent.</em>
              </div>
              <form onSubmit={handleSubmit} noValidate style={{ marginTop: 24 }}>
                <div className="field">
                  <label htmlFor="fp-email">Email address</label>
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={error ? 'error' : ''}
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                  {error && <p className="error-msg">{error}</p>}
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                  {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Sending…</> : 'Send Reset Link'}
                </button>
              </form>
              <p className="auth-footer">
                Remember your password?{' '}
                <Link to="/login">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

