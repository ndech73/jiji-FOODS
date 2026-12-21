import { NavLink, Outlet } from 'react-router-dom';
import { ClipboardList, House, Search, ShoppingBasket } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import { InstallAppButton } from '../../pwa/InstallAppButton';
import './customer-layout.css';
import './customer-pages.css';

const navigation = [
  { to: '/customer', label: 'Home', end: true, icon: House },
  { to: '/customer/browse', label: 'Discover', icon: Search },
  { to: '/customer/cart', label: 'Cart', icon: ShoppingBasket },
  { to: '/customer/orders', label: 'Orders', icon: ClipboardList },
];

export function CustomerLayout() {
  const { user } = useAuth();

  return (
    <div className="customer-shell">
      <aside className="customer-sidebar">
        <a className="brand brand--light" href="/">
          jiji<span>foods</span>
        </a>
        <div className="dashboard-context">
          <span className="eyebrow">Your table</span>
          <strong>Customer space</strong>
        </div>
        <nav className="dashboard-nav" aria-label="Customer navigation">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <item.icon className="dashboard-nav__icon" size={19} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-chip">
            <span className="profile-avatar">{user?.name.charAt(0).toUpperCase()}</span>
            <span>
              <strong>{user?.name}</strong>
              <small>Customer</small>
            </span>
          </div>
          <LogoutButton />
        </div>
      </aside>
      <div className="customer-main">
        <header className="dashboard-topbar">
          <span>Good food starts close to home.</span>
          <div className="topbar-links">
            <NavLink to="/customer/addresses">Addresses</NavLink>
            <NavLink to="/customer/payments">Payments</NavLink>
            <NavLink to="/customer/profile">Profile</NavLink>
            <InstallAppButton />
            <LogoutButton />
          </div>
        </header>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}