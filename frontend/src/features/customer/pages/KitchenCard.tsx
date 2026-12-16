import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../../../components/shared/Notice';
import { apiRequest } from '../../../services/api';
import type { Restaurant } from '../customer.types';

export function KitchenCard({ restaurant }: { restaurant: Restaurant }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(false);

  const chosen = restaurant.meals.filter((meal) => quantities[meal.id]);
  const total = chosen.reduce(
    (sum, meal) => sum + meal.priceKes * (quantities[meal.id] ?? 0),
    0,
  );

  function change(mealId: string, step: number) {
    setPlaced(false);
    setRequestId(crypto.randomUUID());
    setQuantities((current) => ({
      ...current,
      [mealId]: Math.min(20, Math.max(0, (current[mealId] ?? 0) + step)),
    }));
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          restaurantId: restaurant.id,
          phone: data.get('phone'),
          address: data.get('address'),
          items: chosen.map((meal) => ({
            mealId: meal.id,
            quantity: quantities[meal.id],
          })),
        }),
      });
      setQuantities({});
      setRequestId(crypto.randomUUID());
      setPlaced(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not place the order.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="restaurant-card">
      <span aria-hidden="true">✳</span>
      <h2>{restaurant.name}</h2>
      <p>{restaurant.location ?? 'Local kitchen'}</p>
      {restaurant.meals.length === 0 && <p>Nothing available right now.</p>}

      {restaurant.meals.map((meal) => (
        <div key={meal.id}>
          <h3>{meal.name}</h3>
          {meal.description && <p>{meal.description}</p>}
          <strong>KSh {meal.priceKes.toLocaleString()}</strong>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <button
              type="button"
              className="button button--outline"
              aria-label={`Remove one ${meal.name}`}
              onClick={() => change(meal.id, -1)}
            >
              −
            </button>
            <strong>{quantities[meal.id] ?? 0}</strong>
            <button
              type="button"
              className="button button--outline"
              aria-label={`Add one ${meal.name}`}
              onClick={() => change(meal.id, 1)}
            >
              +
            </button>
          </div>
        </div>
      ))}

      {chosen.length > 0 && (
        <form
          onSubmit={placeOrder}
          style={{ display: 'grid', gap: '0.8rem', marginTop: '1.2rem' }}
        >
          <label style={{ display: 'grid', gap: '0.3rem' }}>
            Phone number
            <input name="phone" type="tel" required placeholder="0712345678" />
          </label>
          <label style={{ display: 'grid', gap: '0.3rem' }}>
            Delivery address
            <input name="address" required minLength={5} maxLength={300} />
          </label>
          <strong>Total: KSh {total.toLocaleString()} (pay cash on delivery)</strong>
          <button className="button button--primary" disabled={busy}>
            {busy ? 'Sending…' : 'Place order'}
          </button>
        </form>
      )}

      {error && <Notice tone="error">{error}</Notice>}
      {placed && (
        <Notice tone="success">
          Order placed! <Link to="/customer/orders">See my orders</Link>
        </Notice>
      )}
    </article>
  );
}