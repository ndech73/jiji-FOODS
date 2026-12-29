import { Banknote, Bike, ClipboardList, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice } from '../../../components/shared/Notice';
import { Greeting, StatCard } from '../../../components/shared/StatCard';
import { useLiveData } from '../../../components/shared/useLiveData';

interface Stats {
  menuItems: number;
  ordersToday: number;
  pending: number;
  accepted: number;
  delivering: number;
  salesToday: number;
}

export function VendorOverviewPage() {
  const { user } = useAuth();
  const { data, error } = useLiveData<Stats>('/api/vendor/stats');

  let title = 'Checking your orders…';
  if (data) {
    title =
      data.pending > 0
        ? `${data.pending} new ${data.pending === 1 ? 'order' : 'orders'}`
        : 'No new orders';
  }

  return (
    <>
      <Greeting name={user?.name ?? 'Chef'} note={user?.shop_name || 'Let’s set up your store.'} />
      <section className="hero-card">
        <small>Your kitchen now</small>
        <h2>{title}</h2>
        <div className="hero-card__actions">
          <Link className="button button--primary" to="/vendor/orders">
            See orders
          </Link>
          <Link className="hero-card__link" to="/vendor/products">
            Add or edit meals
          </Link>
        </div>
      </section>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="stat-cards">
        <StatCard featured to="/vendor/earnings" icon={Banknote} prefix="KSh " label="Sales today" value={data?.salesToday} />
        <StatCard to="/vendor/orders" icon={ClipboardList} label="Orders today" value={data?.ordersToday} />
        <StatCard to="/vendor/orders" icon={Bike} label="In progress" value={data && data.accepted + data.delivering} />
        <StatCard to="/vendor/products" icon={Utensils} label="Meals on menu" value={data?.menuItems} />
      </div>
    </>
  );
}