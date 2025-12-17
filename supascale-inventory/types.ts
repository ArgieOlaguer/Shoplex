export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  created_at?: string;
}

export enum ViewMode {
  DASHBOARD = 'DASHBOARD',
  PRODUCTS = 'PRODUCTS',
  DATA_MINING = 'DATA_MINING',
  SETTINGS = 'SETTINGS' // Placeholder for API key settings if needed
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
}
