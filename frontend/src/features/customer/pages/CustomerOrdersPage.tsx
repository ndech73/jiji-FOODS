import { useEffect, useState } from 'react';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';

interface Order {
  id: string;
  status: string;
  totalKes: number;
  createdAt: string;
  restaurant: { name: string };
  items: { id: string; name: string; quantity: number }[];
}

export function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<Order[]>('/api/orders')
      .then((result) => active && setOrders(result))
      .catch(() => active && setError('Could not load your orders.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="Every good meal"
        title="My orders"
        description="Refresh the page to see the latest status."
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
            <h3>KSh {order.totalKes.toLocaleString()}</h3>
            <strong>{order.status === 'PENDING' ? 'Waiting for the kitchen' : order.status}</strong>
          </article>
        ))}
      </div>
    </>
  );
}