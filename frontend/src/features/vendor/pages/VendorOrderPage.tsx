import { useCallback, useEffect, useState } from 'react';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';

interface SellerOrder {
  id: string;
  status: string;
  phone: string;
  address: string;
  totalKes: number;
  createdAt: string;
  items: { id: string; name: string; quantity: number }[];
}

export function VendorOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    try {
      await apiRequest(`/api/vendor/orders/${id}/accept`, { method: 'PATCH' });
      await load();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not accept the order.',
      );
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Service with care"
        title="Customer orders"
        description="New orders appear here."
      />
      {error && <Notice tone="error">{error}</Notice>}
      {loading && <p>Loading orders…</p>}
      {!loading && !error && orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((order) => (
        <article className="restaurant-card" key={order.id}>
          <h2>KSh {order.totalKes.toLocaleString()}</h2>
          <p>
            <strong>{order.status}</strong> · {new Date(order.createdAt).toLocaleString()}
          </p>
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>
                {item.quantity} × {item.name}
              </li>
            ))}
          </ul>
          <p>Deliver to: {order.address}</p>
          <p>
            Phone: <a href={`tel:${order.phone}`}>{order.phone}</a>
          </p>
          {order.status === 'PENDING' && (
            <button
              type="button"
              className="button button--primary"
              onClick={() => void accept(order.id)}
            >
              Accept order
            </button>
          )}
        </article>
      ))}
    </>
  );
}