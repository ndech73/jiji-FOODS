import { Link } from 'react-router-dom';
import { useCart } from '../cart';
import type { Restaurant } from '../customer.types';

export function KitchenCard({ restaurant }: { restaurant: Restaurant }) {
  const { cart, change, refresh } = useCart();
  const restaurantId = String(restaurant.id);
  const quantities = cart?.restaurantId === restaurantId ? cart.quantities : {};
  const count = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);

  return (
    // refresh: another kitchen card may have changed the cart
    <article className="restaurant-card" onPointerEnter={refresh}>
      <span aria-hidden="true">✳</span>
      <h2>{restaurant.name}</h2>
      <p>{restaurant.location ?? 'Local kitchen'}</p>
      {restaurant.meals.length === 0 && <p>Nothing available right now.</p>}

      {restaurant.meals.map((meal) => (
        <div key={meal.id}>
          {meal.imageUrl && (
            <img
              src={meal.imageUrl}
              alt={meal.name}
              loading="lazy"
              style={{
                width: '100%',
                aspectRatio: '4 / 3',
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: '0.7rem',
              }}
            />
          )}
          <h3>{meal.name}</h3>
          {meal.description && <p>{meal.description}</p>}
          <strong>KSh {meal.priceKes.toLocaleString()}</strong>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <button
              type="button"
              className="button button--outline"
              aria-label={`Remove one ${meal.name}`}
              onClick={() => change(restaurantId, meal.id, -1)}
            >
              −
            </button>
            <strong>{quantities[meal.id] ?? 0}</strong>
            <button
              type="button"
              className="button button--outline"
              aria-label={`Add one ${meal.name}`}
              onClick={() => change(restaurantId, meal.id, 1)}
            >
              +
            </button>
          </div>
        </div>
      ))}

      {count > 0 && (
        <p>
          <Link className="button button--primary" to="/customer/cart">
            Go to cart ({count})
          </Link>
        </p>
      )}
    </article>
  );
}