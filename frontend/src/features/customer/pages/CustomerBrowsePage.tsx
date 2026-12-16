import { useEffect, useState } from 'react';
import { KitchenCard } from './KitchenCard';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { getRestaurants } from '../customer.service';
import type { Restaurant } from '../customer.types';

export function CustomerBrowsePage() {
  const [query, setQuery] = useState('');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getRestaurants()
      .then((result) => active && setRestaurants(result))
      .catch(
        () => active && setError('Could not load the food list. Please try again.'),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // A search can match a kitchen, a place or a meal
  const search = query.trim().toLowerCase();
  const results = restaurants.filter((restaurant) =>
    [
      restaurant.name,
      restaurant.location ?? '',
      ...restaurant.meals.map((meal) => meal.name),
    ]
      .join(' ')
      .toLowerCase()
      .includes(search),
  );

  return (
    <>
      <PageHeading
        eyebrow="Find a new favourite"
        title="Browse local food"
        description="Search kitchens and meals around you."
      />
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search kitchens or meals"
          aria-label="Search kitchens or meals"
        />
      </label>
      {loading && <Notice>Loading neighbourhood kitchens…</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {!loading && !error && results.length === 0 && (
        <Notice>No food found yet.</Notice>
      )}
      <div className="restaurant-grid">
        {results.map((restaurant) => (
          <KitchenCard key={restaurant.id} restaurant={restaurant} />
        ))}
      </div>
    </>
  );
}