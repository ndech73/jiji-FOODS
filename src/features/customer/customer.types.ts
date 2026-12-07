export interface Restaurant {
  id: string | number;
  name: string;
  location?: string;
}

export interface CustomerOrder {
  id: string | number;
  status: string;
  created_at?: string;
}
