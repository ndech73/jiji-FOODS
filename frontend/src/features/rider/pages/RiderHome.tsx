import { Banknote, Bike, PackageCheck, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice } from '../../../components/shared/Notice';
import { Greeting, StatCard } from '../../../components/shared/StatCard';
import { useLiveData } from '../../../components/shared/useLiveData';
import { LineChart } from '../../../components/shared/LineChart';
import { RiderProfileCard } from '../RiderProfileCard';

interface Stats {
  online: boolean;
  waiting: number;
  delivering: number;
  deliveredToday: number;
  cashToday: number;
  days: { date: string; cashKes: number }[];
}

export function RiderOverviewPage() {
  const { user } = useAuth();
  const { data, error } = useLiveData<Stats>('/api/rider/stats');

  let title = 'Checking for orders…';
  let action = { to: '/rider/deliveries', label: 'Open deliveries' };
  if (data) {
    if (data.delivering > 0) title = `${data.delivering} on the way`;
    else if (!data.online) {
      title = 'You are offline';
      action = { to: '/rider/availability', label: 'Go online' };
    } else if (data.waiting > 0) title = `${data.waiting} ready for pickup`;
    else title = 'No orders waiting';
  }

  return (
    <>
      <Greeting name={user?.name ?? 'Rider'} note="Ride safe today." />
      <RiderProfileCard />
      <section className="hero-card">
        <small>Your next delivery</small>
        <h2>{title}</h2>
        <Link className="button button--primary" to={action.to}>
          {action.label}
        </Link>
      </section>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="stat-cards">
        <StatCard featured to="/rider/earnings" icon={Banknote} prefix="KSh " label="Cash collected today" value={data?.cashToday} />
        <StatCard to="/rider/earnings" icon={PackageCheck} label="Delivered today" value={data?.deliveredToday} />
        <StatCard to="/rider/deliveries" icon={Bike} label="On the way" value={data?.delivering} />
        <StatCard to="/rider/deliveries" icon={ShoppingBag} label="Ready for pickup" value={data?.waiting} />
      </div>
      {data && <LineChart days={data.days} />}
    </>
  );
}