import { useCallback, useEffect, useState } from 'react';
import { PageHeading } from '../../../components/shared/PageHeading';
import { Notice, UnavailableFeature } from '../../../components/shared/Notice';
import { apiRequest } from '../../../services/api';

export function RiderOverviewPage() {
  return (
    <>
      <PageHeading
        eyebrow="On the move"
        title="Rider dispatch"
        description="Your delivery workspace, designed to keep the route clear."
      />
      <section className="rider-dispatch-card">
        <span className="eyebrow">Your next delivery</span>
        <h2>Open Deliveries to see orders.</h2>
        <p>Take an order, deliver it, then mark it as delivered.</p>
        <span className="dispatch-route" aria-hidden="true">
          ● ─ ─ ─ ◉
        </span>
      </section>
      <div className="rider-quick-links">
        <article>
          <span>01</span>
          <strong>Set your availability</strong>
          <p>Availability controls need a backend workflow.</p>
        </article>
        <article>
          <span>02</span>
          <strong>Review your earnings</strong>
          <p>Delivery and payout records need a backend workflow.</p>
        </article>
      </div>
    </>
  );
}

export function RiderAvailabilityPage() {
  return (
    <>
      <PageHeading
        eyebrow="Your schedule"
        title="Availability"
        description="Control when you are ready to receive delivery requests."
      />
      <UnavailableFeature feature="Rider availability and dispatch preferences" />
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

export function RiderDeliveriesPage() {
  const [available, setAvailable] = useState<Delivery[]>([]);
  const [mine, setMine] = useState<Delivery[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ available: Delivery[]; mine: Delivery[] }>(
        '/api/rider/orders',
      );
      setAvailable(result.available);
      setMine(result.mine);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not load deliveries.',
      );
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
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Something went wrong.',
      );
    }
    await load();
    setBusy(false);
  }

  function card(order: Delivery) {
    return (
      <article className="restaurant-card" key={order.id}>
        <h2>{order.restaurant.name}</h2>
        <p>
          <strong>{order.status}</strong> · KSh {order.totalKes.toLocaleString()} cash
        </p>
        <ul>
          {order.items.map((item) => (
            <li key={item.id}>
              {item.quantity} × {item.name}
            </li>
          ))}
        </ul>
        {order.address && <p>Deliver to: {order.address}</p>}
        {order.phone && (
          <p>
            Phone: <a href={`tel:${order.phone}`}>{order.phone}</a>
          </p>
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
      </article>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="The journey"
        title="Deliveries"
        description="Take an order, deliver it, then mark it as delivered."
      />
      {error && <Notice tone="error">{error}</Notice>}
      <h2>My deliveries</h2>
      {mine.length === 0 && <p>You have no deliveries yet.</p>}
      {mine.map(card)}
      <h2>Ready for pickup</h2>
      {available.length === 0 && <p>No orders waiting.</p>}
      {available.map(card)}
    </>
  );
}

export function RiderEarningsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Your work, accounted for"
        title="Earnings"
        description="A clear view of completed trips and payouts."
      />
      <UnavailableFeature feature="Delivery history and rider earnings" />
    </>
  );
}