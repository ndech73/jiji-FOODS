import { apiRequest } from '../../services/api';
import type {
  VendorMenuItem,
  VendorOrder,
  VendorProfileUpdate,
} from './vendor.types';

export function getVendorMenu(vendorId: string | number): Promise<VendorMenuItem[]> {
  return apiRequest<VendorMenuItem[]>(
    `/api/vendor/menu?vendor_id=${encodeURIComponent(vendorId)}`,
  );
}

export function getVendorOrders(vendorId: string | number): Promise<VendorOrder[]> {
  return apiRequest<VendorOrder[]>(
    `/api/vendor/orders?vendor_id=${encodeURIComponent(vendorId)}`,
  );
}

export function updateVendorProfile(update: VendorProfileUpdate): Promise<{ shop_name: string }> {
  return apiRequest('/api/vendor/shop', {
    method: 'PUT',
    body: JSON.stringify(update),
  });
}
