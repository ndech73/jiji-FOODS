import { apiRequest } from '../../services/api';
import type { Restaurant } from './customer.types';

export interface Delivery {
  phone: string;
  address: string;
}

export function getRestaurants(): Promise<Restaurant[]> {
  return apiRequest<Restaurant[]>('/api/restaurants');
}

export function getDelivery(): Promise<Delivery> {
  return apiRequest<Delivery>('/api/customer/delivery');
}

export function saveDelivery(delivery: Delivery): Promise<Delivery> {
  return apiRequest<Delivery>('/api/customer/delivery', {
    method: 'PUT',
    body: JSON.stringify(delivery),
  });
}