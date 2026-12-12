import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search, Menu, X, LogOut, Settings, Package } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useWishlistStore } from '../store/wishlistStore';
import SearchOverlay from './SearchOverlay';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const accountRef = useRef(null);

  const items = useCartStore((s) => s.items);
  const totalItems = items.reduce((a, i) => a + i.quantity, 0);
  const wishIds = useWishlistStore((s) => s.ids);
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close account dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/shop', label: 'All' },
    { to: '/shop/men', label: "Men's" },
    { to: '/shop/women', label: "Women's" },
    { to: '/shop/new-arrivals', label: 'New Arrivals' },
    { to: '/shop/sale', label: 'Sale' },
  ];

  return (
    <>
      <div className="announcement">
        Free shipping on orders over ₹4,000 &nbsp;·&nbsp; Easy 30-day returns
      </div>

      <header className={`header${scrolled ? ' scrolled' : ''}`}>
        <div className="header-inner">
          {/* Hamburger */}
          <button
            className="hamburger"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>

          {/* Logo */}
          <Link to="/" className="logo" style={{ letterSpacing: '5px' }}>
            VELORA
          </Link>

          {/* Desktop nav */}
          <nav className="header-nav" aria-label="Primary navigation">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/shop'}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="header-actions">
            <button
              className="header-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={18} />
            </button>

            <Link to="/wishlist" className="header-icon-btn" aria-label={`Wishlist (${wishIds.length} items)`}>
              <Heart size={18} />
              {wishIds.length > 0 && <span className="cart-badge">{wishIds.length}</span>}
            </Link>

            {/* Account */}
            <div ref={accountRef} style={{ position: 'relative' }}>
              <button
                className="header-icon-btn"
                onClick={() => {
                  if (!isAuthenticated) navigate('/login');
                  else setAccountOpen((o) => !o);
                }}
                aria-label="Account"
                aria-expanded={accountOpen}
              >
                <User size={18} />
              </button>
              {isAuthenticated && accountOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '48px',
                    right: 0,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    minWidth: '200px',
                    boxShadow: 'var(--shadow-md)',
                    zIndex: 200,
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                    <div style={{ fontWeight: 600 }}>{user?.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '2px' }}>{user?.email}</div>
                  </div>
                  {[
                    { to: '/account', icon: <User size={14} />, label: 'My Account' },
                    { to: '/account/orders', icon: <Package size={14} />, label: 'Orders' },
                    { to: '/account/profile', icon: <Settings size={14} />, label: 'Profile' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setAccountOpen(false)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '12px 16px', fontSize: '13px',
                        color: 'var(--text)', textDecoration: 'none',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-alt)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                    >
                      {item.icon} {item.label}
                    </Link>
                  ))}
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      width: '100%', padding: '12px 16px', fontSize: '13px',
                      color: 'var(--danger)', borderTop: '1px solid var(--border)',
                      background: 'none', textAlign: 'left',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-alt)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>

            <Link to="/cart" className="header-icon-btn" aria-label={`Cart (${totalItems} items)`}>
              <ShoppingBag size={18} />
              {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      {mobileOpen && (
        <>
          <div className="mobile-nav-overlay" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <div className="mobile-nav-header">
              <span className="logo">VELORA</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close navigation">
                <X size={22} />
              </button>
            </div>
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}>
                {l.label}
              </Link>
            ))}
            <hr className="divider" />
            {isAuthenticated ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)}>My Account</Link>
                <Link to="/account/orders" onClick={() => setMobileOpen(false)}>Orders</Link>
                <Link to="/wishlist" onClick={() => setMobileOpen(false)}>Wishlist ({wishIds.length})</Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} style={{ textAlign: 'left', padding: '14px 4px', borderBottom: '1px solid var(--border)', color: 'var(--danger)', width: '100%', fontSize: '14px', fontWeight: 500 }}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>Create Account</Link>
              </>
            )}
          </nav>
        </>
      )}

      {/* Search overlay */}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
}

