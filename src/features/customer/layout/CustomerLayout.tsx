import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import './customer-layout.css';

const navigation = [
  { to: '/customer', label: 'Overview', end: true },
  { to: '/customer/browse', label: 'Find food' },
  { to: '/customer/cart', label: 'My cart' },
  { to: '/customer/orders', label: 'Order history' },
];

export function CustomerLayout() {
  const { user } = useAuth();

  return (
    <div className="customer-shell">
      <aside className="customer-sidebar">
        <a className="brand brand--light" href="/">jiji<span>foods</span></a>
        <div className="dashboard-context"><span className="eyebrow">Your table</span><strong>Customer space</strong></div>
        <nav className="dashboard-nav" aria-label="Customer navigation">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <span className="nav-mark" aria-hidden="true">·</span>{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-chip">
            <span className="profile-avatar">{user?.name.charAt(0).toUpperCase()}</span>
            <span><strong>{user?.name}</strong><small>Customer</small></span>
          </div>
          <LogoutButton />
        </div>
      </aside>
      <div className="customer-main">
        <header className="dashboard-topbar">
          <span>Good food starts close to home.</span>
          <div className="topbar-links">
            <NavLink to="/customer/addresses">Delivery addresses</NavLink>
            <NavLink to="/customer/payments">Payments</NavLink>
            <NavLink to="/customer/profile">Profile</NavLink>
          </div>
        </header>
        <main className="dashboard-content"><Outlet /></main>
      </div>
    </div>
  );
}
