import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LogoutButton } from '../../../components/shared/LogoutButton';
import './rider-layout.css';

const navigation = [
  { to: '/rider', label: 'Dispatch', end: true },
  { to: '/rider/availability', label: 'Availability' },
  { to: '/rider/deliveries', label: 'Deliveries' },
  { to: '/rider/earnings', label: 'Earnings' },
];

export function RiderLayout() {
  const { user } = useAuth();

  return (
    <div className="rider-shell">
      <header className="rider-header">
        <a className="brand" href="/">jiji<span>foods</span></a>
        <span className="rider-header__context">Rider dispatch</span>
        <div className="rider-header__account"><span className="profile-avatar">{user?.name.charAt(0).toUpperCase()}</span><strong>{user?.name}</strong><LogoutButton /></div>
      </header>
      <nav className="rider-nav" aria-label="Rider navigation">
        {navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>)}
      </nav>
      <main className="rider-content"><Outlet /></main>
      <footer className="rider-footer"><span>Stay safe out there.</span><span>Jiji Foods · Rider workspace</span></footer>
    </div>
  );
}
