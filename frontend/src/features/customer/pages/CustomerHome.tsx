import { Banknote, Bike, PackageCheck, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice } from '../../../components/shared/Notice';
import { Greeting, StatCard } from '../../../components/shared/StatCard';
import { useLiveData } from '../../../components/shared/useLiveData';

interface Order {
  status: string;
  totalKes: number;
}

export function CustomerOverviewPage() {
  const { user } = useAuth();
  const { data, error } = useLiveData<Order[]>('/api/orders');

  const delivered = data?.filter((order) => order.status === 'DELIVERED');
  const active = data && data.length - (delivered?.length ?? 0);
  const spent = delivered?.reduce((sum, order) => sum + order.totalKes, 0);

  return (
    <>
      <Greeting name={user?.name ?? 'Friend'} note="Good food starts close to home." />
      <section className="hero-card">
        <small>Hungry?</small>
        <h2>What sounds good today?</h2>
        <Link className="button button--primary" to="/customer/browse">
          Browse local food
        </Link>
      </section>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="stat-cards">
        <StatCard featured to="/customer/orders" icon={Bike} label="Orders in progress" value={active} />
        <StatCard to="/customer/orders" icon={PackageCheck} label="Delivered" value={delivered?.length} />
        <StatCard to="/customer/orders" icon={ShoppingBag} label="Recent orders" value={data?.length} />
        <StatCard to="/customer/orders" icon={Banknote} prefix="KSh " label="Spent on recent orders" value={spent} />
      </div>
    </>
  );
}