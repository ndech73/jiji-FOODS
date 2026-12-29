import { useCallback, useEffect, useState } from 'react';
import { DeliveryRider, type OrderRider } from '../../../components/shared/DeliveryRider';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';
import './vendor-dashboard.css';

interface SellerOrder {
  id: string;
  status: string;
  rider: OrderRider | null;
  phone: string;
  address: string;
  totalKes: number;
  createdAt: string;
  items: { id: string; name: string; quantity: number }[];
}

type Tab = 'new' | 'active' | 'done';

const tabs: { id: Tab; label: string; statuses: string[]; empty: string }[] = [
  { id: 'new', label: 'New', statuses: ['PENDING'], empty: 'No new orders right now.' },
  {
    id: 'active',
    label: 'In progress',
    statuses: ['ACCEPTED', 'DELIVERING'],
    empty: 'Nothing in progress.',
  },
  {
    id: 'done',
    label: 'Done',
    statuses: ['DELIVERED'],
    empty: 'No delivered orders yet.',
  },
];

const statusLabel: Record<string, string> = {
  PENDING: 'New',
  ACCEPTED: 'Waiting for rider',
  DELIVERING: 'On the way',
  DELIVERED: 'Delivered',
};

export function VendorOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('new');
  const [accepting, setAccepting] = useState('');

  const load = useCallback(async () => {
    try {
      setOrders(await apiRequest<SellerOrder[]>('/api/vendor/orders'));
      setError('');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not load orders.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load now, then check for new orders every 15 seconds
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function accept(id: string) {
    setAccepting(id);
    try {
      await apiRequest(`/api/vendor/orders/${id}/accept`, { method: 'PATCH' });
      await load();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not accept the order.',
      );
    } finally {
      setAccepting('');
    }
  }

  const current = tabs.find((item) => item.id === tab) ?? tabs[0];
  const shown = orders.filter((order) => current.statuses.includes(order.status));
  const countFor = (statuses: string[]) =>
    orders.filter((order) => statuses.includes(order.status)).length;

  return (
    <>
      <PageHeading
        eyebrow="Service with care"
        title="Customer orders"
        description="New orders appear here by themselves."
      />

      <div className="vendor-tabs" role="tablist" aria-label="Order groups">
        {tabs.map((item) => {
          const total = countFor(item.statuses);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={tab === item.id ? 'vendor-tab vendor-tab--on' : 'vendor-tab'}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {total > 0 && <span>{total}</span>}
            </button>
          );
        })}
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {loading && <Notice>Loading orders…</Notice>}
      {!loading && !error && shown.length === 0 && <Notice>{current.empty}</Notice>}

      <div className="vendor-order-cards">
        {shown.map((order) => (
          <article className="vendor-order-card" key={order.id}>
            <header>
              <strong>KSh {order.totalKes.toLocaleString()}</strong>
              <span
                className={`vendor-pill vendor-pill--${order.status.toLowerCase()}`}
              >
                {statusLabel[order.status] ?? order.status}
              </span>
            </header>
            <small>
              {new Date(order.createdAt).toLocaleString('en-KE', {
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </small>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  <b>{item.quantity}×</b> {item.name}
                </li>
              ))}
            </ul>
            <DeliveryRider rider={order.rider} />
            <p>
              <span>Deliver to</span>
              {order.address}
            </p>
            <div className="vendor-order-card__actions">
              <a className="button button--outline" href={`tel:${order.phone}`}>
                Call {order.phone}
              </a>
              {order.status === 'PENDING' && (
                <button
                  type="button"
                  className="button button--primary"
                  disabled={accepting === order.id}
                  onClick={() => void accept(order.id)}
                >
                  {accepting === order.id ? 'Accepting…' : 'Accept order'}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}