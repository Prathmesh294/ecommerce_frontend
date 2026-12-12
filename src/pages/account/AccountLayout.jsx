import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';

export default function AccountLayout() {
  const { user, logout } = useAuthStore();
  const { ids } = useWishlistStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { to: '/account', label: 'Overview', end: true },
    { to: '/account/profile', label: 'Profile' },
    { to: '/account/addresses', label: 'Addresses' },
    { to: '/account/orders', label: 'Orders' },
    { to: '/wishlist', label: `Wishlist (${ids.length})` },
  ];

  return (
    <div className="container">
      <div className="account-layout">
        {/* Sidebar nav */}
        <nav className="account-nav" aria-label="Account navigation">
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
          </div>
          {navItems.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              {label}
            </NavLink>
          ))}
          <button
            className="danger"
            onClick={handleLogout}
            style={{ display: 'block', padding: '12px 0', borderBottom: '1px solid var(--border)', color: 'var(--danger)', width: '100%', textAlign: 'left', fontSize: 13, fontWeight: 500, background: 'none', border: 'none', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
          >
            Sign Out
          </button>
        </nav>

        {/* Page content */}
        <div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
