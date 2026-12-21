import { NavLink, Outlet } from 'react-router-dom';
import { Bike, Clock3, LayoutDashboard, Wallet } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import { InstallAppButton } from '../../pwa/InstallAppButton';
import './rider-layout.css';

const navigation = [
  { to: '/rider', label: 'Home', end: true, icon: LayoutDashboard },
  { to: '/rider/availability', label: 'Status', icon: Clock3 },
  { to: '/rider/deliveries', label: 'Deliveries', icon: Bike },
  { to: '/rider/earnings', label: 'Earnings', icon: Wallet },
];

export function RiderLayout() {
  const { user } = useAuth();

  return (
    <div className="rider-shell">
      <header className="rider-header">
        <a className="brand" href="/">
          jiji<span>foods</span>
        </a>
        <span className="rider-header__context">Rider dispatch</span>
        <div className="rider-header__account">
          <span className="profile-avatar">{user?.name.charAt(0).toUpperCase()}</span>
          <strong>{user?.name}</strong>
          <InstallAppButton />
          <LogoutButton />
        </div>
      </header>
      <nav className="rider-nav" aria-label="Rider navigation">
        {navigation.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            <item.icon className="rider-nav__icon" size={19} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <main className="rider-content">
        <Outlet />
      </main>
      <footer className="rider-footer">
        <span>Stay safe out there.</span>
        <span>Jiji Foods · Rider workspace</span>
      </footer>
    </div>
  );
}
