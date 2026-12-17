import { useState } from 'react';
import { useAuth } from '../../app/providers/AuthProvider';

export interface Cart {
  restaurantId: string;
  quantities: Record<string, number>;
  requestId: string; // stops a double tap making two orders
}

// The cart is saved in this browser, separately for each customer
export function useCart() {
  const { user } = useAuth();
  const key = `jiji-cart-${user?.id ?? 'guest'}`;

  const [cart, setCart] = useState<Cart | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') as Cart | null;
    } catch {
      return null;
    }
  });

  function save(next: Cart | null) {
    setCart(next);
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {
      // Storage is blocked: the cart still works until the page closes
    }
  }

  // Read the newest saved cart, so two kitchen cards never overwrite each other
  function latest(): Cart | null {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') as Cart | null;
    } catch {
      return cart;
    }
  }

  function change(restaurantId: string, mealId: string, step: number) {
    let current = latest();
    if (current && current.restaurantId !== restaurantId) {
      if (step < 0) return;
      if (!window.confirm('Your cart has food from another kitchen. Start a new cart?')) {
        return;
      }
      current = null;
    }

    const quantities = { ...current?.quantities };
    const quantity = Math.min(20, Math.max(0, (quantities[mealId] ?? 0) + step));
    if (quantity === 0) delete quantities[mealId];
    else quantities[mealId] = quantity;

    save(
      Object.keys(quantities).length
        ? { restaurantId, quantities, requestId: crypto.randomUUID() }
        : null,
    );
  }

  return { cart, change, clear: () => save(null), refresh: () => setCart(latest()) };
}