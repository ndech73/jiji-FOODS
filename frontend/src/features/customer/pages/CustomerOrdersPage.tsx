import { useEffect, useState } from 'react';
import { DeliveryRider, type OrderRider } from '../../../components/shared/DeliveryRider';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';

interface Order {
  id: string;
  status: string;
  rider: OrderRider | null;
  totalKes: number;
  createdAt: string;
  restaurant: { name: string };
  items: { id: string; name: string; quantity: number }[];
}

const statusText: Record<string, string> = {
  PENDING: 'Waiting for the kitchen',
  ACCEPTED: 'The kitchen accepted your order',
  DELIVERING: 'Your rider is on the way',
  DELIVERED: 'Delivered',
};

export function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load now, then check for a new status every 15 seconds
  useEffect(() => {
    let active = true;
    const load = () =>
      apiRequest<Order[]>('/api/orders')
        .then((result) => {
          if (!active) return;
          setOrders(result);
          setError('');
        })
        .catch(() => active && setError('Could not load your orders.'))
        .finally(() => active && setLoading(false));
    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="Every good meal"
        title="My orders"
        description="Your order status updates on its own."
      />
      {loading && <Notice>Loading your orders…</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {!loading && !error && orders.length === 0 && <Notice>No orders yet.</Notice>}
      <div className="restaurant-grid">
        {orders.map((order) => (
          <article className="restaurant-card" key={order.id}>
            <h2>{order.restaurant.name}</h2>
            <p>{new Date(order.createdAt).toLocaleString()}</p>
            {order.items.map((item) => (
              <p key={item.id}>
                {item.quantity} × {item.name}
              </p>
            ))}
            <DeliveryRider rider={order.rider} />
            <h3>KSh {order.totalKes.toLocaleString()}</h3>
            <strong>{statusText[order.status] ?? order.status}</strong>
          </article>
        ))}
      </div>
    </>
  );
}