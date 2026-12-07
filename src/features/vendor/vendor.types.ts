export interface VendorMenuItem {
  id: string | number;
  name: string;
  price: number | string;
}

export interface VendorOrder {
  id: string | number;
  status: string;
}

export interface VendorProfileUpdate {
  vendor_id: string | number;
  shop: string;
}
