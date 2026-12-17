import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { PageHeading } from '../../../components/shared/PageHeading';
import { Notice, UnavailableFeature } from '../../../components/shared/Notice';
import { apiRequest } from '../../../services/api';
import { useCart } from '../cart';
import { getRestaurants } from '../customer.service';
import type { Restaurant } from '../customer.types';

export function CustomerOverviewPage() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getRestaurants()
      .then((result) => {
        if (active) setRestaurants(result);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load restaurants.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="A fresh start"
        title={`Welcome, ${user?.name.split(' ')[0] ?? 'friend'}`}
        description="Find something lovely from the kitchens and makers around you."
      />
      <section className="customer-welcome-card">
        <div>
          <span className="eyebrow">Your neighbourhood, on the menu</span>
          <h2>What sounds good today?</h2>
          <p>Discover local restaurants and the food they are making fresh.</p>
          <Link className="button button--primary" to="/customer/browse">
            Browse local food <span>↗</span>
          </Link>
        </div>
        <span className="welcome-ornament" aria-hidden="true">
          ✳
        </span>
      </section>
      <section className="dashboard-section">
        <div className="section-title-row">
          <div>
            <span className="eyebrow">Close to you</span>
            <h2>Neighbourhood kitchens</h2>
          </div>
          <Link to="/customer/browse">
            Explore <span>↗</span>
          </Link>
        </div>
        {loading && <Notice>Loading kitchens…</Notice>}
        {error && (
          <Notice tone="error">
            Restaurant listing is not available from the backend yet ({error}).
          </Notice>
        )}
        {!loading && !error && restaurants.length === 0 && (
          <UnavailableFeature feature="Restaurant listings" />
        )}
        {restaurants.length > 0 && (
          <div className="restaurant-grid">
            {restaurants.slice(0, 3).map((restaurant) => (
              <article className="restaurant-card" key={restaurant.id}>
                <span aria-hidden="true">✳</span>
                <h3>{restaurant.name}</h3>
                <p>{restaurant.location ?? 'Local kitchen'}</p>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="dashboard-shortcuts">
        <Link to="/customer/orders">
          <span>01</span>
          <strong>Keep up with an order</strong>
          <small>See your recent order updates</small>
        </Link>
        <Link to="/customer/profile">
          <span>02</span>
          <strong>Make yourself at home</strong>
          <small>Review your profile details</small>
        </Link>
      </section>
    </>
  );
}

export function CustomerCartPage() {
  const { cart, change, clear } = useCart();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(false);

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

      {!loading && restaurant && cart && lines.length > 0 && (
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
        </article>
      )}
    </>
  );
}

export function CustomerProfilePage() {
  const { user } = useAuth();
  return (
    <>
      <PageHeading
        eyebrow="A little about you"
        title="Your profile"
        description="Your account details are ready for future profile settings."
      />
      <div className="profile-details">
        <div>
          <span>Full name</span>
          <strong>{user?.name}</strong>
        </div>
        <div>
          <span>Email address</span>
          <strong>{user?.email}</strong>
        </div>
        <div>
          <span>Account type</span>
          <strong>Customer</strong>
        </div>
      </div>
      <Notice>
        Profile editing is not connected because the backend does not currently expose a
        profile update endpoint.
      </Notice>
    </>
  );
}

export function CustomerAddressesPage() {
  return (
    <>
      <PageHeading
        eyebrow="A familiar doorstep"
        title="Delivery addresses"
        description="Manage the places where your orders can find you."
      />
      <UnavailableFeature feature="Saved delivery addresses" />
    </>
  );
}

export function CustomerPaymentsPage() {
  return (
    <>
      <PageHeading
        eyebrow="A smooth finish"
        title="Payment methods"
        description="How you pay for your food."
      />
      <Notice>Cash on delivery: pay the rider when your food arrives.</Notice>
    </>
  );
}