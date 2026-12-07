import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import './vendor-layout.css';

const navigation = [
  { to: '/vendor', label: 'Overview', end: true },
  { to: '/vendor/products', label: 'Menu & products' },
  { to: '/vendor/orders', label: 'Orders' },
  { to: '/vendor/earnings', label: 'Earnings' },
];

export function VendorLayout() {
  const { user } = useAuth();

  return (
    <div className="vendor-shell">
      <aside className="vendor-sidebar">
        <a className="brand brand--light" href="/">jiji<span>foods</span></a>
        <div className="vendor-brand-card">
          <span className="vendor-brand-card__icon" aria-hidden="true">✳</span>
          <span className="eyebrow">Business studio</span>
          <strong>{user?.shop_name || 'Your kitchen'}</strong>
          <small>Vendor workspace</small>
        </div>
        <nav className="vendor-nav" aria-label="Vendor navigation">
          <span className="eyebrow">Manage your business</span>
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <span className="vendor-nav__dot" aria-hidden="true" />{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="vendor-sidebar__bottom">
          <NavLink className="vendor-profile-link" to="/vendor/profile">Store profile <span>↗</span></NavLink>
          <LogoutButton />
        </div>
      </aside>
      <main className="vendor-main">
        <header className="vendor-topbar">
          <div><span className="eyebrow">Your business, thoughtfully managed</span><strong>{user?.name}</strong></div>
          <span className="vendor-status"><i aria-hidden="true" />Workspace</span>
        </header>
        <div className="vendor-content"><Outlet /></div>
      </main>
    </div>
  );
}
