import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Store } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import { InstallAppButton } from '../../pwa/InstallAppButton';
// The team area looks like the seller area, so it reuses the same styles
import '../../vendor/layout/vendor-layout.css';
import '../../vendor/layout/vendor-sidebar.css';
import './admin.css';

const navigation = [
  { to: '/admin', label: 'Overview', end: true, icon: LayoutDashboard },
  { to: '/admin/sellers', label: 'Sellers', icon: Store },
];

export function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="vendor-shell admin-shell">
      <aside className="vendor-sidebar">
        <a className="brand brand--light" href="/">
          jiji<span>foods</span>
        </a>
        <div className="vendor-brand-card">
          <span className="vendor-brand-card__icon" aria-hidden="true">
            ✳
          </span>
          <span className="eyebrow">Jiji team</span>
          <strong>{user?.name || 'Team member'}</strong>
          <small>Staff workspace</small>
        </div>
        <nav className="vendor-nav" aria-label="Staff navigation">
          <span className="eyebrow">Run the marketplace</span>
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
            <span className="eyebrow">Jiji Foods staff</span>
            <strong>{user?.email}</strong>
          </div>
          <div className="vendor-topbar__actions">
            <span className="vendor-status">
              <i aria-hidden="true" />
              Staff
            </span>
            <InstallAppButton />
            <LogoutButton />
          </div>
        </header>
        <div className="vendor-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}