import Constants from 'expo-constants';

// Get API URL from config - must be set via EXPO_PUBLIC_API_URL environment variable
const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error('EXPO_PUBLIC_API_URL environment variable must be set. Use: expo start --tunnel or set to your LAN IP');
}

// Types imported from shared schema (we'll create a copy for mobile)
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  imageUrl: string | null;
  qrCode: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string | null;
  latitude: number;
  longitude: number;
  storeType: string;
  distance?: number;
}

export interface StoreInventory {
  id: string;
  storeId: string;
  productId: string;
  quantity: number;
  lastUpdated: string;
  store: Store;
  product: Product;
}

export interface StockReport {
  id: string;
  productId: string;
  storeId: string;
  reportType: 'in_stock' | 'out_of_stock' | 'limited_stock';
  reportDate: string;
  reportedBy: string;
  upvotes: number;
  product: Product;
  store: Store;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_URL;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Product endpoints
  async searchProducts(query: string, category?: string): Promise<Product[]> {
    const params = new URLSearchParams({ q: query });
    if (category) params.append('category', category);
    return this.request<Product[]>(`/api/products/search?${params}`);
  }

  async getProductByQR(qrCode: string, lat: number, lng: number, radius: number = 50): Promise<StoreInventory[]> {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius: radius.toString()
    });
    return this.request<StoreInventory[]>(`/api/products/qr/${qrCode}?${params}`);
  }

  async getProduct(id: string): Promise<Product> {
    return this.request<Product>(`/api/products/${id}`);
  }

  async getProducts(): Promise<Product[]> {
    return this.request<Product[]>('/api/products');
  }

  // Store endpoints
  async getNearbyStores(lat: number, lng: number, radius: number = 50): Promise<Store[]> {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius: radius.toString()
    });
    return this.request<Store[]>(`/api/stores/nearby?${params}`);
  }

  async getStores(): Promise<Store[]> {
    return this.request<Store[]>('/api/stores');
  }

  async getStore(id: string): Promise<Store> {
    return this.request<Store>(`/api/stores/${id}`);
  }

  // Reports endpoints
  async getRecentReports(limit: number = 10): Promise<StockReport[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    return this.request<StockReport[]>(`/api/reports?${params}`);
  }

  async createStockReport(report: {
    productId: string;
    storeId: string;
    reportType: 'in_stock' | 'out_of_stock' | 'limited_stock';
    reportedBy: string;
  }): Promise<StockReport> {
    return this.request<StockReport>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(report),
    });
  }

  async upvoteReport(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/reports/${id}/upvote`, {
      method: 'POST',
    });
  }

  // Categories endpoint
  async getCategories(): Promise<string[]> {
    return this.request<string[]>('/api/categories');
  }
}

export const apiClient = new ApiClient();
export default apiClient;