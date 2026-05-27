import { create } from 'zustand';
import { api } from '../lib/api';
import { Product } from '@store/types';

export interface LocalCartItem {
  id: string; // matches productId for guest, cartItemId for user
  productId: string;
  quantity: number;
  product: Product;
}

interface CartState {
  items: LocalCartItem[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  initializeCart: (isLoggedIn: boolean) => Promise<void>;
  addItem: (product: Product, quantity: number, isLoggedIn: boolean) => Promise<void>;
  updateQuantity: (id: string, quantity: number, isLoggedIn: boolean) => Promise<void>;
  removeItem: (id: string, isLoggedIn: boolean) => Promise<void>;
  clearCart: (isLoggedIn: boolean) => Promise<void>;
  mergeGuestCart: () => Promise<void>;
}

const GUEST_CART_KEY = 'thirenex_guest_cart';

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,

  initializeCart: async (isLoggedIn: boolean) => {
    set({ isLoading: true, error: null });
    try {
      if (isLoggedIn) {
        const res = await api.cart.get();
        const serverItems = res.data.items.map((item: any) => ({
          id: item.id,
          productId: item.productId,
          quantity: item.quantity,
          product: item.product,
        }));
        set({ items: serverItems });
      } else {
        // Load from LocalStorage
        const localData = localStorage.getItem(GUEST_CART_KEY);
        if (localData) {
          set({ items: JSON.parse(localData) });
        } else {
          set({ items: [] });
        }
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to initialize cart' });
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (product: Product, quantity: number, isLoggedIn: boolean) => {
    set({ isLoading: true, error: null });
    try {
      if (isLoggedIn) {
        // DB sync
        await api.cart.addItem({ productId: product.id, quantity });
        // Refresh full cart from database
        const res = await api.cart.get();
        const serverItems = res.data.items.map((item: any) => ({
          id: item.id,
          productId: item.productId,
          quantity: item.quantity,
          product: item.product,
        }));
        set({ items: serverItems });
      } else {
        // LocalStorage update
        const currentItems = [...get().items];
        const existingItem = currentItems.find((item) => item.productId === product.id);

        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          currentItems.push({
            id: product.id, // For guests, we use the product ID as the item key
            productId: product.id,
            quantity,
            product,
          });
        }
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(currentItems));
        set({ items: currentItems });
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to add item' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (id: string, quantity: number, isLoggedIn: boolean) => {
    set({ isLoading: true, error: null });
    try {
      if (isLoggedIn) {
        // DB sync (id is cartItemId here)
        await api.cart.updateItem(id, quantity);
        const res = await api.cart.get();
        const serverItems = res.data.items.map((item: any) => ({
          id: item.id,
          productId: item.productId,
          quantity: item.quantity,
          product: item.product,
        }));
        set({ items: serverItems });
      } else {
        // LocalStorage update (id is productId here)
        const currentItems = get().items.map((item) => {
          if (item.id === id) {
            return { ...item, quantity };
          }
          return item;
        });
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(currentItems));
        set({ items: currentItems });
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to update quantity' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  removeItem: async (id: string, isLoggedIn: boolean) => {
    set({ isLoading: true, error: null });
    try {
      if (isLoggedIn) {
        // DB sync (id is cartItemId here)
        await api.cart.removeItem(id);
        const res = await api.cart.get();
        const serverItems = res.data.items.map((item: any) => ({
          id: item.id,
          productId: item.productId,
          quantity: item.quantity,
          product: item.product,
        }));
        set({ items: serverItems });
      } else {
        // LocalStorage update (id is productId here)
        const currentItems = get().items.filter((item) => item.id !== id);
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(currentItems));
        set({ items: currentItems });
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to remove item' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  clearCart: async (isLoggedIn: boolean) => {
    set({ isLoading: true, error: null });
    try {
      if (isLoggedIn) {
        const res = await api.cart.get();
        const items = res.data.items;
        for (const item of items) {
          await api.cart.removeItem(item.id);
        }
      }
      localStorage.removeItem(GUEST_CART_KEY);
      set({ items: [] });
    } catch (err: any) {
      set({ error: err.message || 'Failed to clear cart' });
    } finally {
      set({ isLoading: false });
    }
  },

  mergeGuestCart: async () => {
    const localData = localStorage.getItem(GUEST_CART_KEY);
    if (!localData) return;

    try {
      const guestItems: LocalCartItem[] = JSON.parse(localData);
      
      // Upload each item to the server sequentially
      for (const item of guestItems) {
        await api.cart.addItem({
          productId: item.productId,
          quantity: item.quantity,
        });
      }

      // Clear local storage cart
      localStorage.removeItem(GUEST_CART_KEY);

      // Refresh final cart
      const res = await api.cart.get();
      const serverItems = res.data.items.map((item: any) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        product: item.product,
      }));
      set({ items: serverItems });
    } catch (error) {
      console.error('Failed to merge guest cart with server cart:', error);
    }
  },
}));
