import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';
// Cards, tabs and number boxes come from the seller styles
import '../../vendor/pages/vendor-dashboard.css';
import '../layout/admin.css';

type SellerStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

interface AdminStats {
  sellers: { pending: number; approved: number; rejected: number };
  people: { customers: number; sellers: number; riders: number; staff: number };
  orders: {
    today: number;
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
  };
  sales: { today: number; week: number; total: number };
}

interface AdminSeller {
  id: string;
  storeName: string;
  status: SellerStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  createdAt: string;
  ownerName: string;
  ownerEmail: string;
  mealCount: number;
}

const kes = (amount: number) => `KSh ${amount.toLocaleString()}`;

const niceDate = (value: string) =>
  new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

// ---------- Overview ----------

export function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState('');

  // Loads the numbers now, then again every 30 seconds
  useEffect(() => {
    let active = true;
    const load = () =>
      apiRequest<AdminStats>('/api/admin/stats')
        .then((result) => {
          if (!active) return;
          setStats(result);
          setError('');
        })
        .catch((requestError: unknown) => {
          if (active) setError(message(requestError, 'Could not load the numbers.'));
        });
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const waiting = stats?.sellers.pending ?? 0;
  const dash = '—';

  return (
    <>
      <PageHeading
        eyebrow="Run the marketplace"
        title="Overview"
        description="How Jiji Foods is doing right now."
      />

      {error && <Notice tone="error">{error}</Notice>}

      {waiting > 0 && (
        <Link className="vendor-alert" to="/admin/sellers">
          <span>
            <strong>
              {waiting} {waiting === 1 ? 'seller is' : 'sellers are'} waiting
            </strong>
            <small>Tap to review</small>
          </span>
          <b aria-hidden="true">→</b>
        </Link>
      )}

      <h2 className="admin-section-title">Orders and sales</h2>
      <div className="vendor-stat-grid">
        <article>
          <span>Orders today</span>
          <strong>{stats ? stats.orders.today : dash}</strong>
          <small>{stats ? `${stats.orders.total} in total` : ' '}</small>
        </article>
        <article>
          <span>Sales today</span>
          <strong>{stats ? kes(stats.sales.today) : dash}</strong>
          <small>Delivered orders</small>
        </article>
        <article>
          <span>Last 7 days</span>
          <strong>{stats ? kes(stats.sales.week) : dash}</strong>
          <small>Delivered orders</small>
        </article>
        <article>
          <span>All time</span>
          <strong>{stats ? kes(stats.sales.total) : dash}</strong>
          <small>{stats ? `${stats.orders.delivered} delivered` : ' '}</small>
        </article>
        <article>
          <span>New orders</span>
          <strong>{stats ? stats.orders.pending : dash}</strong>
          <small>Waiting for a seller</small>
        </article>
        <article>
          <span>In progress</span>
          <strong>{stats ? stats.orders.inProgress : dash}</strong>
          <small>Accepted or on the way</small>
        </article>
      </div>

      <h2 className="admin-section-title">People</h2>
      <div className="vendor-stat-grid">
        <article>
          <span>Customers</span>
          <strong>{stats ? stats.people.customers : dash}</strong>
        </article>
        <article>
          <span>Sellers</span>
          <strong>{stats ? stats.people.sellers : dash}</strong>
          <small>
            {stats
              ? `${stats.sellers.approved} approved · ${stats.sellers.pending} waiting`
              : ' '}
          </small>
        </article>
        <article>
          <span>Riders</span>
          <strong>{stats ? stats.people.riders : dash}</strong>
        </article>
        <article>
          <span>Jiji team</span>
          <strong>{stats ? stats.people.staff : dash}</strong>
        </article>
      </div>
    </>
  );
}

// ---------- Sellers ----------

type Tab = 'PENDING' | 'APPROVED' | 'REJECTED';

const tabs: { id: Tab; label: string; empty: string }[] = [
  { id: 'PENDING', label: 'Waiting', empty: 'Nobody is waiting for approval.' },
  { id: 'APPROVED', label: 'Approved', empty: 'No approved sellers yet.' },
  { id: 'REJECTED', label: 'Rejected', empty: 'No rejected sellers.' },
];

const statusLabel: Record<SellerStatus, string> = {
  PENDING: 'Waiting',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export function AdminSellersPage() {
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('PENDING');
  const [busy, setBusy] = useState('');
  const [rejecting, setRejecting] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(
    () =>
      apiRequest<AdminSeller[]>('/api/admin/sellers')
        .then((result) => {
          setSellers(result);
          setError('');
        })
        .catch((requestError: unknown) => {
          setError(message(requestError, 'Could not load the sellers.'));
        })
        .finally(() => setLoading(false)),
    [],
  );

  // Load now, then check for new sellers every 30 seconds
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function approve(id: string) {
    setBusy(id);
    setError('');
    try {
      await apiRequest(`/api/admin/sellers/${id}/approve`, { method: 'POST' });
      await load();
    } catch (requestError) {
      setError(message(requestError, 'Could not approve this seller.'));
    } finally {
      setBusy('');
    }
  }

  async function reject(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    setBusy(id);
    setError('');
    try {
      await apiRequest(`/api/admin/sellers/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ note: note.trim() }),
      });
      setRejecting('');
      setNote('');
      await load();
    } catch (requestError) {
      setError(message(requestError, 'Could not reject this seller.'));
    } finally {
      setBusy('');
    }
  }

  function openReject(id: string) {
    setRejecting(id);
    setNote('');
    setError('');
  }

  const current = tabs.find((item) => item.id === tab) ?? tabs[0];
  const shown = sellers.filter((seller) => seller.status === current.id);
  const countFor = (status: SellerStatus) =>
    sellers.filter((seller) => seller.status === status).length;

  return (
    <>
      <PageHeading
        eyebrow="Keep the menu trusted"
        title="Sellers"
        description="Customers only see a kitchen after you approve its seller."
      />

      <div className="vendor-tabs" role="tablist" aria-label="Seller groups">
        {tabs.map((item) => {
          const total = countFor(item.id);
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
      {loading && <Notice>Loading sellers…</Notice>}
      {!loading && !error && shown.length === 0 && <Notice>{current.empty}</Notice>}

      <div className="admin-seller-list">
        {shown.map((seller) => (
          <article className="vendor-order-card admin-seller-card" key={seller.id}>
            <header>
              <strong>{seller.storeName}</strong>
              <span
                className={`vendor-pill vendor-pill--${seller.status.toLowerCase()}`}
              >
                {statusLabel[seller.status]}
              </span>
            </header>

            <div className="admin-owner">
              <span>{seller.ownerName}</span>
              <a href={`mailto:${seller.ownerEmail}`}>{seller.ownerEmail}</a>
            </div>

            <div className="admin-seller-facts">
              <span>Joined {niceDate(seller.createdAt)}</span>
              <span>
                {seller.mealCount === 0
                  ? 'No meals added yet'
                  : `${seller.mealCount} ${seller.mealCount === 1 ? 'meal' : 'meals'} on the menu`}
              </span>
              {seller.reviewedAt && seller.reviewedBy && (
                <span>
                  {statusLabel[seller.status]} by {seller.reviewedBy} on{' '}
                  {niceDate(seller.reviewedAt)}
                </span>
              )}
            </div>

            {seller.status === 'REJECTED' && seller.reviewNote && (
              <p className="admin-note">Reason given: {seller.reviewNote}</p>
            )}

            {rejecting === seller.id ? (
              <form
                className="admin-reject-form"
                onSubmit={(event) => void reject(event, seller.id)}
              >
                <label>
                  Why? The seller will read this.
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    minLength={3}
                    maxLength={300}
                    required
                    autoFocus
                    placeholder="For example: please add clear photos of your food"
                  />
                  <small>{note.length}/300</small>
                </label>
                <div className="vendor-order-card__actions">
                  <button
                    type="button"
                    className="button button--outline"
                    disabled={busy === seller.id}
                    onClick={() => setRejecting('')}
                  >
                    Cancel
                  </button>
                  <button
                    className="button button--primary"
                    disabled={busy === seller.id || note.trim().length < 3}
                  >
                    {busy === seller.id ? 'Saving…' : 'Confirm'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="vendor-order-card__actions">
                {seller.status !== 'REJECTED' && (
                  <button
                    type="button"
                    className="button button--outline"
                    disabled={busy === seller.id}
                    onClick={() => openReject(seller.id)}
                  >
                    {seller.status === 'APPROVED' ? 'Remove approval' : 'Reject'}
                  </button>
                )}
                {seller.status !== 'APPROVED' && (
                  <button
                    type="button"
                    className="button button--primary"
                    disabled={busy === seller.id}
                    onClick={() => void approve(seller.id)}
                  >
                    {busy === seller.id
                      ? 'Saving…'
                      : seller.status === 'REJECTED'
                        ? 'Approve instead'
                        : 'Approve seller'}
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}