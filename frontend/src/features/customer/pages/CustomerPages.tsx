import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { PageHeading } from '../../../components/shared/PageHeading';
import { Notice, UnavailableFeature } from '../../../components/shared/Notice';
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

export function CustomerBrowsePage() {
  const [query, setQuery] = useState('');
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

  const filteredRestaurants = restaurants.filter((restaurant) =>
    `${restaurant.name} ${restaurant.location ?? ''}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <>
      <PageHeading
        eyebrow="Find a new favourite"
        title="Browse local food"
        description="Search the restaurants and independent kitchens around you."
      />
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search restaurants or neighbourhoods"
          aria-label="Search restaurants"
        />
      </label>
      {loading && <Notice>Loading neighbourhood kitchens…</Notice>}
      {error && (
        <Notice tone="error">
          Restaurant listing is not available from the backend yet ({error}).
        </Notice>
      )}
      {!loading && !error && filteredRestaurants.length === 0 && (
        <UnavailableFeature feature="Food discovery" />
      )}
      {filteredRestaurants.length > 0 && (
        <div className="restaurant-grid">
          {filteredRestaurants.map((restaurant) => (
            <article className="restaurant-card" key={restaurant.id}>
              <span aria-hidden="true">✳</span>
              <h2>{restaurant.name}</h2>
              <p>{restaurant.location ?? 'Local kitchen'}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export function CustomerCartPage() {
  return (
    <>
      <PageHeading
        eyebrow="Your picks"
        title="My cart"
        description="Your selected dishes will be gathered here."
      />
      <UnavailableFeature feature="Cart and checkout" />
    </>
  );
}

export function CustomerOrdersPage() {
  return (
    <>
      <PageHeading
        eyebrow="Every good meal"
        title="Order history"
        description="Follow your current orders and revisit the ones you loved."
      />
      <Notice>
        Customer-scoped order history is not available from the current API. The
        existing general order endpoint is intentionally not used here because it does
        not scope results to the signed-in customer.
      </Notice>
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
        description="Payment options will be available when checkout is connected."
      />
      <UnavailableFeature feature="Payments and checkout" />
    </>
  );
}
