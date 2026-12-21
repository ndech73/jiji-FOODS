import { NavLink, Outlet } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, Package, Store, Wallet } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import { InstallAppButton } from '../../pwa/InstallAppButton';
import { VendorApprovalBanner } from './VendorApprovalBanner';
import './vendor-layout.css';
import './vendor-sidebar.css';

const navigation = [
  { to: '/vendor', label: 'Home', end: true, icon: LayoutDashboard },
  { to: '/vendor/products', label: 'Products', icon: Package },
  { to: '/vendor/orders', label: 'Orders', icon: ClipboardList },
  { to: '/vendor/earnings', label: 'Earnings', icon: Wallet },
  { to: '/vendor/profile', label: 'Store', icon: Store },
];

export function VendorLayout() {
  const { user } = useAuth();

  return (
    <div className="vendor-shell">
      <aside className="vendor-sidebar">
        <a className="brand brand--light" href="/">
          jiji<span>foods</span>
        </a>
        <div className="vendor-brand-card">
          <span className="vendor-brand-card__icon" aria-hidden="true">
            ✳
          </span>
          <span className="eyebrow">Business studio</span>
          <strong>{user?.shop_name || 'Your kitchen'}</strong>
          <small>Vendor workspace</small>
        </div>
        <nav className="vendor-nav" aria-label="Vendor navigation">
          <span className="eyebrow">Manage your business</span>
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <item.icon className="vendor-nav__icon" size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="vendor-sidebar__bottom">
          <LogoutButton />
        </div>
      </aside>
      <main className="vendor-main">
        <header className="vendor-topbar">
          <div>
            <span className="eyebrow">Your business, thoughtfully managed</span>
            <strong>{user?.name}</strong>
          </div>
          <div className="vendor-topbar__actions">
            <span className="vendor-status">
              <i aria-hidden="true" />
              Workspace
            </span>
            <InstallAppButton />
            <LogoutButton />
          </div>
        </header>
        <div className="vendor-content">
          <VendorApprovalBanner />
          <Outlet />
        </div>
      </main>
    </div>
  );
}