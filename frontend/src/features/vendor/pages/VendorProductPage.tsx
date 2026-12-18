import { useEffect, useState, type FormEvent } from 'react';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { uploadMealPhoto } from '../meal-photo';
import './vendor-products.css';

interface Meal {
  id: string;
  name: string;
  description: string;
  priceKes: number;
  isAvailable: boolean;
  imageUrl: string | null;
}

const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';

export function VendorProductsPage() {
  const { user } = useAuth();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<Meal[]>('/api/vendor/meals')
      .then((result) => active && setMeals(result))
      .catch((requestError) => active && setError(message(requestError)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (requestError) {
      setError(message(requestError));
    } finally {
      setBusy(false);
    }
  }

  function addMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const photo = data.get('photo');
    void run(async () => {
      const imageUrl =
        user && photo instanceof File && photo.size > 0
          ? await uploadMealPhoto(String(user.id), photo)
          : undefined;
      const meal = await apiRequest<Meal>('/api/vendor/meals', {
        method: 'POST',
        body: JSON.stringify({
          name: data.get('name'),
          description: data.get('description'),
          priceKes: Number(data.get('price')),
          imageUrl,
        }),
      });
      setMeals((current) => [meal, ...current]);
      form.reset();
    });
  }

  function changePhoto(meal: Meal, file: File | undefined) {
    if (!user || !file) return;
    void run(async () => {
      const imageUrl = await uploadMealPhoto(String(user.id), file);
      await apiRequest(`/api/vendor/meals/${meal.id}/photo`, {
        method: 'PATCH',
        body: JSON.stringify({ imageUrl }),
      });
      setMeals((current) =>
        current.map((item) => (item.id === meal.id ? { ...item, imageUrl } : item)),
      );
    });
  }

  function toggleMeal(meal: Meal) {
    void run(async () => {
      const isAvailable = !meal.isAvailable;
      await apiRequest(`/api/vendor/meals/${meal.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable }),
      });
      setMeals((current) =>
        current.map((item) =>
          item.id === meal.id ? { ...item, isAvailable } : item,
        ),
      );
    });
  }

  function deleteMeal(meal: Meal) {
    if (!window.confirm(`Delete ${meal.name}?`)) return;
    void run(async () => {
      await apiRequest(`/api/vendor/meals/${meal.id}`, { method: 'DELETE' });
      setMeals((current) => current.filter((item) => item.id !== meal.id));
    });
  }

  return (
    <>
      <PageHeading
        eyebrow="The things you make"
        title="Menu & products"
        description="Add your meals and switch them off when they run out."
      />
      {error && <Notice tone="error">{error}</Notice>}
      {loading && <Notice>Loading your menu…</Notice>}
      {!loading && meals.length === 0 && <Notice>No meals yet. Add your first one.</Notice>}

      <div className="vendor-product-list">
        {meals.map((meal) => (
          <article
            className={
              meal.isAvailable
                ? 'vendor-product-card'
                : 'vendor-product-card vendor-product-card--soldout'
            }
            key={meal.id}
          >
            {meal.imageUrl ? (
              <img
                className="vendor-product-card__photo"
                src={meal.imageUrl}
                alt={meal.name}
              />
            ) : (
              <div className="vendor-product-card__photo vendor-product-card__photo--empty">
                No photo
              </div>
            )}

            <div className="vendor-product-card__info">
              <span className="product-kicker">
                {meal.isAvailable ? 'Available' : 'Sold out'}
              </span>
              <h2>{meal.name}</h2>
              {meal.description && <p>{meal.description}</p>}
              <strong>KSh {meal.priceKes.toLocaleString()}</strong>
            </div>

            <div className="vendor-product-card__actions">
              <label className="button button--outline">
                {meal.imageUrl ? 'Change photo' : 'Add photo'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={busy}
                  hidden
                  onChange={(event) => changePhoto(meal, event.target.files?.[0])}
                />
              </label>
              <button
                type="button"
                className="button button--outline"
                disabled={busy}
                onClick={() => toggleMeal(meal)}
              >
                {meal.isAvailable ? 'Mark sold out' : 'Mark available'}
              </button>
              <button
                type="button"
                className="button button--outline"
                disabled={busy}
                onClick={() => deleteMeal(meal)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      <form className="vendor-profile-form" onSubmit={addMeal}>
        <h2>Add a meal</h2>
        <label>
          Meal name
          <input name="name" required minLength={2} maxLength={120} />
        </label>
        <label>
          Short description
          <input name="description" maxLength={300} />
        </label>
        <label>
          Price (KSh)
          <input name="price" type="number" required min={1} max={100000} step={1} />
        </label>
        <label>
          Food photo
          <input name="photo" type="file" accept="image/*" />
        </label>
        <button className="button button--primary" disabled={busy}>
          {busy ? 'Please wait…' : 'Add meal'}
        </button>
      </form>
    </>
  );
}