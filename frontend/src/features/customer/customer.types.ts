export interface Meal {
  id: string;
  name: string;
  description: string;
  priceKes: number;
  imageUrl: string | null;
}

export interface Restaurant {
  id: string | number;
  name: string;
  location?: string;
  meals: Meal[];
}

export interface CustomerOrder {
  id: string | number;
  status: string;
  created_at?: string;
}