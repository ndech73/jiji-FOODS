import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../../components/shared/PageHeading';
import { Notice } from '../../../components/shared/Notice';
import { apiRequest } from '../../../services/api';
import { LineChart } from '../../../components/shared/LineChart';
import './rider-dashboard.css';

interface RiderStats {
  online: boolean;
  waiting: number;
  delivering: number;
  deliveredToday: number;
  deliveredWeek: number;
  deliveredTotal: number;
  cashToday: number;
  cashWeek: number;
  cashTotal: number;
  days: { date: string; orders: number; cashKes: number }[];
}

const kes = (amount: number) => `KSh ${amount.toLocaleString()}`;
const errorText = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

// Loads the numbers now, then again every 30 seconds
function useRiderStats() {
  const [stats, setStats] = useState<RiderStats | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setStats(await apiRequest<RiderStats>('/api/rider/stats'));
      setError('');
    } catch (requestError) {
      setError(errorText(requestError, 'Could not load your numbers.'));
    }
  }, []);

  useEffect(() => {
    void reload();
    const timer = window.setInterval(() => void reload(), 30_000);
    return () => window.clearInterval(timer);
  }, [reload]);

  return { stats, error, reload };
}

export function RiderOverviewPage() {
  const { stats, error } = useRiderStats();

  let title = 'Loading…';
  let text = 'Checking for orders.';
  let link = { to: '/rider/deliveries', label: 'Open deliveries' };
  if (stats) {
    if (stats.delivering > 0) {
      title = `${stats.delivering} on the way`;
      text = 'Deliver it, collect the cash, then mark it as delivered.';
    } else if (!stats.online) {
      title = 'You are offline';
      text = 'Go online to see orders that are ready for pickup.';
      link = { to: '/rider/availability', label: 'Go online' };
    } else if (stats.waiting > 0) {
      title = `${stats.waiting} ${stats.waiting === 1 ? 'order' : 'orders'} ready for pickup`;
      text = 'Take one to start delivering.';
    } else {
      title = 'No orders waiting';
      text = 'New orders show up here by themselves.';
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="On the move"
        title="Rider dispatch"
        description="Your delivery workspace, designed to keep the route clear."
      />
      <section className="rider-dispatch-card">
        <span className="eyebrow">Your next delivery</span>
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="button button--primary rider-dispatch-card__cta" to={link.to}>
          {link.label}
        </Link>
        <span className="dispatch-route" aria-hidden="true">
          ● ─ ─ ─ ◉
        </span>
      </section>

      {error && <Notice tone="error">{error}</Notice>}

      <div className="rider-stat-grid">
        <article>
          <span>Deliveries today</span>
          <strong>{stats ? stats.deliveredToday : '—'}</strong>
        </article>
        <article>
          <span>Cash collected today</span>
          <strong>{stats ? kes(stats.cashToday) : '—'}</strong>
        </article>
        <article>
          <span>On the way</span>
          <strong>{stats ? stats.delivering : '—'}</strong>
        </article>
        <article>
          <span>Ready for pickup</span>
          <strong>{stats ? stats.waiting : '—'}</strong>
          <small>{stats && !stats.online ? 'You are offline' : ' '}</small>
        </article>
      </div>
    </>
  );
}

export function RiderAvailabilityPage() {
  const { stats, error, reload } = useRiderStats();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  async function setOnline(online: boolean) {
    setBusy(true);
    setProblem('');
    try {
      await apiRequest('/api/rider/availability', {
        method: 'PUT',
        body: JSON.stringify({ online }),
      });
      await reload();
    } catch (requestError) {
      setProblem(errorText(requestError, 'Could not change your status.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Your schedule"
        title="Availability"
        description="Go online when you are ready to deliver."
      />
      {(error || problem) && <Notice tone="error">{problem || error}</Notice>}

      {stats && (
        <section className="rider-status-card">
          <span
            className={
              stats.online
                ? 'rider-status-dot rider-status-dot--on'
                : 'rider-status-dot'
            }
            aria-hidden="true"
          />
          <h2>{stats.online ? 'You are online' : 'You are offline'}</h2>
          <p>
            {stats.online
              ? 'You can see and take orders that are ready for pickup.'
              : 'You will not see new orders until you go online.'}
          </p>
          <button
            type="button"
            className={
              stats.online ? 'button button--outline' : 'button button--primary'
            }
            disabled={busy}
            onClick={() => void setOnline(!stats.online)}
          >
            {busy ? 'Please wait…' : stats.online ? 'Go offline' : 'Go online'}
          </button>
        </section>
      )}
    </>
  );
}

interface Delivery {
  id: string;
  status: string;
  totalKes: number;
  restaurant: { name: string };
  items: { id: string; name: string; quantity: number }[];
  // The server only sends these after you take the delivery
  phone?: string;
  address?: string;
}

type Tab = 'pickup' | 'active' | 'done';

const statusLabel: Record<string, string> = {
  ACCEPTED: 'Ready for pickup',
  DELIVERING: 'On the way',
  DELIVERED: 'Delivered',
};

export function RiderDeliveriesPage() {
  const [online, setOnline] = useState(true);
  const [available, setAvailable] = useState<Delivery[]>([]);
  const [mine, setMine] = useState<Delivery[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>('pickup');

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{
        online: boolean;
        available: Delivery[];
        mine: Delivery[];
      }>('/api/rider/orders');
      setOnline(result.online);
      setAvailable(result.available);
      setMine(result.mine);
    } catch (requestError) {
      setError(errorText(requestError, 'Could not load deliveries.'));
    }
  }, []);

  // Load now, then check again every 15 seconds
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function update(id: string, action: 'take' | 'delivered') {
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/api/rider/orders/${id}/${action}`, { method: 'PATCH' });
      // Show the order in its new tab
      setTab(action === 'take' ? 'active' : 'done');
    } catch (requestError) {
      setError(errorText(requestError, 'Something went wrong.'));
    }
    await load();
    setBusy(false);
  }

  const active = mine.filter((order) => order.status === 'DELIVERING');
  const done = mine.filter((order) => order.status === 'DELIVERED');
  const tabs: { id: Tab; label: string; orders: Delivery[]; empty: string }[] = [
    { id: 'pickup', label: 'Pickup', orders: available, empty: 'No orders waiting.' },
    {
      id: 'active',
      label: 'On the way',
      orders: active,
      empty: 'No deliveries on the way.',
    },
    { id: 'done', label: 'Done', orders: done, empty: 'No finished deliveries yet.' },
  ];
  const current = tabs.find((item) => item.id === tab) ?? tabs[0];

  return (
    <>
      <PageHeading
        eyebrow="The journey"
        title="Deliveries"
        description="Take an order, deliver it, then mark it as delivered."
      />

      <div className="rider-tabs" role="tablist" aria-label="Delivery groups">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'rider-tab rider-tab--on' : 'rider-tab'}
            onClick={() => setTab(item.id)}
          >
            {item.label}
            {item.orders.length > 0 && <span>{item.orders.length}</span>}
          </button>
        ))}
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {tab === 'pickup' && !online && (
        <Notice>
          You are offline, so no orders are shown.{' '}
          <Link to="/rider/availability">Go online</Link>
        </Notice>
      )}
      {(tab !== 'pickup' || online) && current.orders.length === 0 && (
        <Notice>{current.empty}</Notice>
      )}

      <div className="rider-order-cards">
        {current.orders.map((order) => (
          <article className="rider-order-card" key={order.id}>
            <header>
              <h2>{order.restaurant.name}</h2>
              <span className={`rider-pill rider-pill--${order.status.toLowerCase()}`}>
                {statusLabel[order.status] ?? order.status}
              </span>
            </header>
            <div className="rider-order-card__cash">
              <span>Cash to collect</span>
              <strong>{kes(order.totalKes)}</strong>
            </div>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  <b>{item.quantity}×</b> {item.name}
                </li>
              ))}
            </ul>
            {order.address && (
              <p>
                <span>Deliver to</span>
                {order.address}
              </p>
            )}
            <div className="rider-order-card__actions">
              {order.phone && (
                <a className="button button--outline" href={`tel:${order.phone}`}>
                  Call {order.phone}
                </a>
              )}
              {order.status === 'ACCEPTED' && (
                <button
                  type="button"
                  className="button button--primary"
                  disabled={busy}
                  onClick={() => void update(order.id, 'take')}
                >
                  Take delivery
                </button>
              )}
              {order.status === 'DELIVERING' && (
                <button
                  type="button"
                  className="button button--primary"
                  disabled={busy}
                  onClick={() => void update(order.id, 'delivered')}
                >
                  Mark as delivered
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function RiderEarningsPage() {
  const { stats, error } = useRiderStats();
  const mostTrips = stats ? Math.max(...stats.days.map((day) => day.orders), 1) : 1;

  return (
    <>
      <PageHeading
        eyebrow="Your work, accounted for"
        title="Earnings"
        description="Your finished deliveries and the cash you collected."
      />
      {error && <Notice tone="error">{error}</Notice>}
      {!stats && !error && <Notice>Loading your numbers…</Notice>}

      {stats && (
        <>
          <div className="rider-stat-grid rider-stat-grid--six">
            <article>
              <span>Deliveries today</span>
              <strong>{stats.deliveredToday}</strong>
            </article>
            <article>
              <span>Cash today</span>
              <strong>{kes(stats.cashToday)}</strong>
            </article>
            <article>
              <span>Last 7 days</span>
              <strong>{stats.deliveredWeek}</strong>
              <small>deliveries</small>
            </article>
            <article>
              <span>Cash, 7 days</span>
              <strong>{kes(stats.cashWeek)}</strong>
            </article>
            <article>
              <span>All time</span>
              <strong>{stats.deliveredTotal}</strong>
              <small>deliveries</small>
            </article>
            <article>
              <span>Cash, all time</span>
              <strong>{kes(stats.cashTotal)}</strong>
            </article>
          </div>

          <p className="rider-note">
            Cash is the money customers paid you on delivery. It is not your pay. Pay
            per delivery is not set up yet.
          </p>

          <LineChart days={stats.days} />

          <section className="rider-chart">
            <h2>Deliveries, last 7 days</h2>
            {stats.deliveredWeek === 0 ? (
              <p className="rider-chart__empty">
                No deliveries in the last 7 days yet.
              </p>
            ) : (
              <div className="rider-bars">
                {stats.days.map((day) => (
                  <div
                    className="rider-bar"
                    key={day.date}
                    title={`${day.orders} ${day.orders === 1 ? 'delivery' : 'deliveries'}, ${kes(day.cashKes)} cash`}
                  >
                    <small>{day.orders > 0 ? day.orders : ''}</small>
                    <div className="rider-bar__track">
                      <div
                        className="rider-bar__fill"
                        style={{
                          height: `${Math.round((day.orders / mostTrips) * 100)}%`,
                        }}
                      />
                    </div>
                    <span>
                      {new Date(`${day.date}T00:00:00Z`).toLocaleDateString('en-KE', {
                        weekday: 'short',
                        timeZone: 'UTC',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}