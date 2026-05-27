import { useAuthStore } from '../store/authStore';
import { 
  RegisterInput, 
  LoginInput, 
  ProductInput, 
  ReviewInput, 
  CartItemInput, 
  CheckoutInput, 
  UpdateOrderStatusInput 
} from '@store/validators';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

export async function apiRequest(path: string, options: FetchOptions = {}): Promise<any> {
  const { skipAuth = false, ...fetchOptions } = options;
  const url = `${API_BASE_URL}${path}`;

  // Build headers
  const headers = new Headers(fetchOptions.headers);
  if (!(fetchOptions.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Attach access token if present and not skipped
  if (!skipAuth) {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  // Set credentials for HTTP-only cookies
  fetchOptions.credentials = 'include';
  fetchOptions.headers = headers;

  try {
    const response = await fetch(url, fetchOptions);

    if (response.status === 401 && !skipAuth) {
      // Access token expired, attempt refresh
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshRes = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
          });

          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            const newToken = refreshData.accessToken;
            useAuthStore.getState().setAuth(refreshData.user, newToken);
            isRefreshing = false;
            onRefreshed(newToken);
          } else {
            isRefreshing = false;
            useAuthStore.getState().clearAuth();
            throw new Error('Session expired. Please log in again.');
          }
        } catch (refreshErr) {
          isRefreshing = false;
          useAuthStore.getState().clearAuth();
          throw refreshErr;
        }
      }

      // Queue current request until token is refreshed
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh(async (token) => {
          try {
            const retryHeaders = new Headers(fetchOptions.headers);
            retryHeaders.set('Authorization', `Bearer ${token}`);
            fetchOptions.headers = retryHeaders;
            const retryResponse = await fetch(url, fetchOptions);
            if (!retryResponse.ok) {
              const errorData = await retryResponse.json().catch(() => ({}));
              reject(new Error(errorData.message || 'Request failed after refresh.'));
            } else {
              resolve(await retryResponse.json());
            }
          } catch (err) {
            reject(err);
          }
        });
      });
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Request failed with status ${response.status}`);
    }

    // Stripe webhook returns plain text/json status
    if (path === '/api/orders/webhook') {
      return await response.text();
    }

    return await response.json();
  } catch (error: any) {
    console.error(`API Request Error [${path}]:`, error);
    throw error;
  }
}

export const api = {
  // Auth
  auth: {
    register: (data: RegisterInput) => 
      apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(data), skipAuth: true }),
    login: (data: LoginInput) => 
      apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(data), skipAuth: true }),
    refresh: () => 
      apiRequest('/api/auth/refresh', { method: 'POST', skipAuth: true }),
    logout: () => 
      apiRequest('/api/auth/logout', { method: 'POST' }),
  },

  // Products
  products: {
    list: (params: {
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      search?: string;
      sortBy?: string;
      order?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    }) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query.set(key, String(val));
        }
      });
      return apiRequest(`/api/products?${query.toString()}`, { method: 'GET', skipAuth: true });
    },
    getBySlug: (slug: string) => 
      apiRequest(`/api/products/${slug}`, { method: 'GET', skipAuth: true }),
    create: (data: ProductInput) => 
      apiRequest('/api/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: ProductInput) => 
      apiRequest(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => 
      apiRequest(`/api/products/${id}`, { method: 'DELETE' }),
    uploadImage: (id: string, formData: FormData) => 
      apiRequest(`/api/products/${id}/upload`, { 
        method: 'POST', 
        body: formData,
        // Content-Type must not be set, browser will automatically set boundary for FormData
      }),
  },

  // Cart
  cart: {
    get: () => apiRequest('/api/cart', { method: 'GET' }),
    addItem: (data: CartItemInput) => apiRequest('/api/cart/items', { method: 'POST', body: JSON.stringify(data) }),
    updateItem: (id: string, quantity: number) => apiRequest(`/api/cart/items/${id}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
    removeItem: (id: string) => apiRequest(`/api/cart/items/${id}`, { method: 'DELETE' }),
  },

  // Orders
  orders: {
    create: (data: CheckoutInput) => apiRequest('/api/orders', { method: 'POST', body: JSON.stringify(data) }),
    list: () => apiRequest('/api/orders', { method: 'GET' }),
    getDetail: (id: string) => apiRequest(`/api/orders/${id}`, { method: 'GET' }),
    updateStatus: (id: string, data: UpdateOrderStatusInput) => apiRequest(`/api/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
    adminList: (status?: string) => {
      const query = status && status !== 'all' ? `?status=${status}` : '';
      return apiRequest(`/api/orders/admin/list${query}`, { method: 'GET' });
    },
  },

  // Reviews
  reviews: {
    create: (productId: string, data: ReviewInput) => apiRequest(`/api/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) => apiRequest(`/api/products/reviews/${id}`, { method: 'DELETE' }),
  },

  // Admin stats
  admin: {
    getStats: () => apiRequest('/api/admin/stats', { method: 'GET' }),
    getUsers: () => apiRequest('/api/admin/users', { method: 'GET' }),
  },
};
