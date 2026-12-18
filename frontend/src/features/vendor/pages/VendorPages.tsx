import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';
import { updateVendorProfile } from '../vendor.service';
import './vendor-dashboard.css';

interface VendorStats {
  menuItems: number;
  availableItems: number;
  ordersToday: number;
  pending: number;
  accepted: number;
  delivering: number;
  delivered: number;
  salesToday: number;
  salesWeek: number;
  salesTotal: number;
  days: { date: string; orders: number; totalKes: number }[];
}

const kes = (amount: number) => `KSh ${amount.toLocaleString()}`;
const shortKes = (amount: number) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(
    amount,
  );

// Loads the numbers now, then again every 30 seconds
function useVendorStats() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = () =>
      apiRequest<VendorStats>('/api/vendor/stats')
        .then((result) => {
          if (!active) return;
          setStats(result);
          setError('');
        })
        .catch((requestError) => {
          if (!active) return;
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load your numbers.',
          );
        });
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return { stats, error };
}

export function VendorOverviewPage() {
  const { user } = useAuth();
  const { stats, error } = useVendorStats();
  const storeName = user?.shop_name;
  const inProgress = stats ? stats.accepted + stats.delivering : 0;

  return (
    <>
      <PageHeading
        eyebrow="Business overview"
        title={`Good day, ${user?.name.split(' ')[0] ?? 'there'}`}
        description="A clear view of your kitchen's activity and the work ahead."
      />
      <div className="vendor-welcome">
        <div>
          <span className="eyebrow">Your Jiji Foods workspace</span>
          <h2>
            {storeName === undefined
              ? 'Your kitchen'
              : storeName || 'Let’s set up your store'}
          </h2>
          <p>Keep your menu fresh and stay close to each order.</p>
        </div>
        <span aria-hidden="true">✳</span>
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {stats && stats.pending > 0 && (
        <Link className="vendor-alert" to="/vendor/orders">
          <span>
            <strong>
              {stats.pending} new {stats.pending === 1 ? 'order' : 'orders'}
            </strong>
            <small>Tap to accept {stats.pending === 1 ? 'it' : 'them'}</small>
          </span>
          <b aria-hidden="true">→</b>
        </Link>
      )}

      <div className="vendor-stat-grid">
        <article>
          <span>Orders today</span>
          <strong>{stats ? stats.ordersToday : '—'}</strong>
        </article>
        <article>
          <span>Sales today</span>
          <strong>{stats ? kes(stats.salesToday) : '—'}</strong>
          <small>Delivered orders</small>
        </article>
        <article>
          <span>In progress</span>
          <strong>{stats ? inProgress : '—'}</strong>
          <small>Accepted or on the way</small>
        </article>
        <article>
          <span>Menu items</span>
          <strong>{stats ? stats.menuItems : '—'}</strong>
          <small>{stats ? `${stats.availableItems} available now` : ' '}</small>
        </article>
      </div>

      <div className="vendor-quick-actions">
        <Link className="button button--primary" to="/vendor/products">
          Add or edit meals
        </Link>
        <Link className="button button--outline" to="/vendor/orders">
          See all orders
        </Link>
      </div>
    </>
  );
}

export function VendorProfilePage() {
  const { user, updateUser } = useAuth();
  // null means "nothing typed yet", so the saved name from the server shows
  const [typed, setTyped] = useState<string | null>(null);
  const shopName = typed ?? user?.shop_name ?? '';
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const result = await updateVendorProfile(shopName.trim());
      const nextUser = { ...user, shop_name: result.shop_name };
      updateUser(nextUser);
      setTyped(null);
      setMessage('Your store name has been saved.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to save the store name.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Business identity"
        title="Store profile"
        description="Keep the essentials about your kitchen up to date."
      />
      <form className="vendor-profile-form" onSubmit={handleSubmit}>
        <div>
          <span className="eyebrow">Account details</span>
          <h2>Your kitchen on Jiji</h2>
        </div>
        <label>
          Business name
          <input
            value={shopName}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Your restaurant or shop name"
            required
            maxLength={160}
          />
        </label>
        <label>
          Contact name
          <input value={user?.name ?? ''} readOnly />
        </label>
        <label>
          Email address
          <input value={user?.email ?? ''} readOnly />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="success">{message}</Notice>}
        <button className="button button--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save store name'}
        </button>
      </form>
    </>
  );
}

export function VendorEarningsPage() {
  const { stats, error } = useVendorStats();
  const biggestDay = stats ? Math.max(...stats.days.map((day) => day.totalKes), 1) : 1;

  return (
    <>
      <PageHeading
        eyebrow="Know your numbers"
        title="Sales & earnings"
        description="Money from orders that have been delivered."
      />
      {error && <Notice tone="error">{error}</Notice>}
      {!stats && !error && <Notice>Loading your numbers…</Notice>}

      {stats && (
        <>
          <div className="vendor-stat-grid">
            <article>
              <span>Today</span>
              <strong>{kes(stats.salesToday)}</strong>
            </article>
            <article>
              <span>Last 7 days</span>
              <strong>{kes(stats.salesWeek)}</strong>
            </article>
            <article>
              <span>All time</span>
              <strong>{kes(stats.salesTotal)}</strong>
            </article>
            <article>
              <span>Delivered orders</span>
              <strong>{stats.delivered}</strong>
            </article>
          </div>

          <section className="vendor-panel vendor-chart">
            <h2>Last 7 days</h2>
            {stats.salesWeek === 0 ? (
              <p className="vendor-chart__empty">
                No delivered orders in the last 7 days yet.
              </p>
            ) : (
              <div className="vendor-bars">
                {stats.days.map((day) => (
                  <div
                    className="vendor-bar"
                    key={day.date}
                    title={`${kes(day.totalKes)} from ${day.orders} ${day.orders === 1 ? 'order' : 'orders'}`}
                  >
                    <small>{day.totalKes > 0 ? shortKes(day.totalKes) : ''}</small>
                    <div className="vendor-bar__track">
                      <div
                        className="vendor-bar__fill"
                        style={{
                          height: `${Math.round((day.totalKes / biggestDay) * 100)}%`,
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