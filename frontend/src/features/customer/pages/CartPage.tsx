import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { apiRequest } from '../../../services/api';
import { useCart } from '../cart';
import { getDelivery, getRestaurants, type Delivery } from '../customer.service';
import type { Restaurant } from '../customer.types';

export function CustomerCartPage() {
  const { cart, change, clear } = useCart();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(false);
  const [saved, setSaved] = useState<Delivery | null>(null);

  useEffect(() => {
    let active = true;
    getDelivery()
      .then((result) => active && setSaved(result))
      // No saved details is fine: the customer can type them
      .catch(() => active && setSaved({ phone: '', address: '' }));
    return () => {
      active = false;
    };
  }, []);

  // Prices come fresh from the server, not from what was saved in the cart
  useEffect(() => {
    let active = true;
    getRestaurants()
      .then((result) => active && setRestaurants(result))
      .catch(() => active && setError('Could not load your cart. Refresh the page.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const restaurant = restaurants.find((item) => String(item.id) === cart?.restaurantId);
  const lines = (restaurant?.meals ?? []).flatMap((meal) => {
    const quantity = cart?.quantities[meal.id] ?? 0;
    return quantity ? [{ ...meal, quantity }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.priceKes * line.quantity, 0);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          requestId: cart.requestId,
          restaurantId: cart.restaurantId,
          phone: data.get('phone'),
          address: data.get('address'),
          items: lines.map((line) => ({ mealId: line.id, quantity: line.quantity })),
        }),
      });
      clear();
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
    <>
      <PageHeading
        eyebrow="Your picks"
        title="My cart"
        description="Check your food, then place your order."
      />
      {error && <Notice tone="error">{error}</Notice>}
      {placed && (
        <Notice tone="success">
          Order placed! <Link to="/customer/orders">See my orders</Link>
        </Notice>
      )}
      {loading && <Notice>Loading your cart…</Notice>}
      {!loading && !placed && lines.length === 0 && (
        <Notice>
          Your cart is empty. <Link to="/customer/browse">Find food</Link>
          {cart && (
            <button type="button" className="button button--outline" onClick={clear}>
              Clear old cart
            </button>
          )}
        </Notice>
      )}

      {!loading && saved && restaurant && cart && lines.length > 0 && (
        <article className="restaurant-card">
          <h2>{restaurant.name}</h2>
          {lines.map((line) => (
            <div key={line.id}>
              <h3>{line.name}</h3>
              <p>KSh {(line.priceKes * line.quantity).toLocaleString()}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <button
                  type="button"
                  className="button button--outline"
                  aria-label={`Remove one ${line.name}`}
                  onClick={() => change(cart.restaurantId, line.id, -1)}
                >
                  −
                </button>
                <strong>{line.quantity}</strong>
                <button
                  type="button"
                  className="button button--outline"
                  aria-label={`Add one ${line.name}`}
                  onClick={() => change(cart.restaurantId, line.id, 1)}
                >
                  +
                </button>
              </div>
            </div>
          ))}
          <form
            onSubmit={placeOrder}
            style={{ display: 'grid', gap: '0.8rem', marginTop: '1.2rem' }}
          >
            <label style={{ display: 'grid', gap: '0.3rem' }}>
              Phone number
              <input
                name="phone"
                type="tel"
                required
                placeholder="0712345678"
                defaultValue={saved.phone}
              />
            </label>
            <label style={{ display: 'grid', gap: '0.3rem' }}>
              Delivery address
              <input
                name="address"
                required
                minLength={5}
                maxLength={300}
                defaultValue={saved.address}
              />
            </label>
            <strong>Total: KSh {total.toLocaleString()} (pay cash on delivery)</strong>
            <button className="button button--primary" disabled={busy}>
              {busy ? 'Sending…' : 'Place order'}
            </button>
          </form>
        </article>
      )}
    </>
  );
}