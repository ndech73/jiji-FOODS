import { apiRequest } from '../../services/api';
export function updateVendorProfile(storeName: string): Promise<{ shop_name: string }> {
  return apiRequest('/api/vendor/profile', {
    method: 'PUT',
    body: JSON.stringify({ storeName }),
  });
}
