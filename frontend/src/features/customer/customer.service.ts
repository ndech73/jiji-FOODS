import { apiRequest } from '../../services/api';
import type { Restaurant } from './customer.types';

export function getRestaurants(): Promise<Restaurant[]> {
  return apiRequest<Restaurant[]>('/api/restaurants');
}
