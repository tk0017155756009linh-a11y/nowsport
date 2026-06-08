import { create } from 'zustand';
import { type Product, type ProductVariant, type CartItem as BackendCartItem } from '../types';
import { cartService } from '../api/cart.service';
import { useAuthStore } from './useAuthStore';
import { getErrorMessage } from '../utils/apiError';

// Cấu trúc item phẳng để dễ hiển thị trong Cart.tsx
interface CartItem {
  variantId: string; // Kết hợp productId + size
  name: string;
  image: string;
  price: number;
  size: string;
  quantity: number;
  backendId?: string; // ID của CartItem trong backend
}

interface CartState {
  items: CartItem[];
  isLoading: boolean;
  error: string | null;

  // Local actions (for optimistic updates)
  addToCart: (product: Product, variant: ProductVariant) => Promise<void>;
  removeFromCart: (variantId: string) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;

  // Local storage fallbacks
  addToCartLocal: (product: Product, variant: ProductVariant) => void;
  removeFromCartLocal: (variantId: string) => void;
  updateQuantityLocal: (variantId: string, quantity: number) => void;
  loadCartFromLocal: () => void;

  // Backend sync
  loadCart: () => Promise<void>;
  syncCart: () => Promise<void>;
  clearCart: () => void;

  // Computed
  totalPrice: () => number;
  totalItems: () => number;
}

const LOCAL_CART_KEY = 'localCart';

const saveLocalCart = (items: CartItem[]) => {
  localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,

  addToCart: async (product, variant) => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      // Fallback to local storage for non-authenticated users
      get().addToCartLocal(product, variant);
      return;
    }

    set({ isLoading: true, error: null });
    try {
      await cartService.addToCart({
        variantId: variant.id,
        quantity: 1
      });
      await get().loadCart(); // Reload cart from backend
    } catch (error: unknown) {
      set({ error: getErrorMessage(error, 'Failed to add item to cart') });
      // Fallback to local on error
      get().addToCartLocal(product, variant);
    } finally {
      set({ isLoading: false });
    }
  },

  removeFromCart: async (variantId: string) => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      get().removeFromCartLocal(variantId);
      return;
    }

    set({ isLoading: true, error: null });
    try {
      let item = get().items.find((i) => i.variantId === variantId);
      if (!item?.backendId) {
        await get().loadCart();
        item = get().items.find((i) => i.variantId === variantId);
      }
      if (item?.backendId) {
        await cartService.removeFromCart(item.backendId);
        await get().loadCart();
      } else {
        get().removeFromCartLocal(variantId);
      }
    } catch (error: unknown) {
      set({ error: getErrorMessage(error, 'Failed to remove item from cart') });
      get().removeFromCartLocal(variantId);
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (variantId: string, quantity: number) => {
    const safeQuantity = Math.max(0, quantity);
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      get().updateQuantityLocal(variantId, safeQuantity);
      return;
    }

    set({ isLoading: true, error: null });
    try {
      let item = get().items.find((i) => i.variantId === variantId);
      if (!item?.backendId) {
        await get().loadCart();
        item = get().items.find((i) => i.variantId === variantId);
      }
      if (item?.backendId) {
        // Backend has no update-quantity endpoint, so we emulate it.
        await cartService.removeFromCart(item.backendId);
        if (safeQuantity > 0) {
          await cartService.addToCart({ variantId: item.variantId, quantity: safeQuantity });
        }
        await get().loadCart();
      } else {
        get().updateQuantityLocal(variantId, safeQuantity);
      }
    } catch (error: unknown) {
      set({ error: getErrorMessage(error, 'Failed to update quantity') });
      get().updateQuantityLocal(variantId, safeQuantity);
    } finally {
      set({ isLoading: false });
    }
  },

  loadCart: async () => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      get().loadCartFromLocal();
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const cartResponse = await cartService.getCart();
      const rawItems = Array.isArray(cartResponse.items) ? cartResponse.items : [];
      const items: CartItem[] = rawItems.map((item: BackendCartItem) => ({
        variantId: item.variantId,
        name: item.variant?.product?.name || 'Unknown Product',
        image: item.variant?.product?.thumbnail || '',
        price: Number(item.variant?.price || 0),
        size: item.variant?.size?.toString() || 'N/A',
        quantity: item.quantity,
        backendId: item.id
      }));
      set({ items, isLoading: false });
      saveLocalCart(items);
    } catch (error: unknown) {
      get().loadCartFromLocal();
      set({
        error: getErrorMessage(error, 'Failed to load cart'),
        isLoading: false
      });
    }
  },

  syncCart: async () => {
    await get().loadCart();
  },

  clearCart: () => {
    localStorage.removeItem(LOCAL_CART_KEY);
    set({ items: [], error: null });
  },

  // Local storage fallbacks
  addToCartLocal: (product, variant) => set((state) => {
    const variantId = variant.id;
    const existingItem = state.items.find((item) => item.variantId === variantId);

    if (existingItem) {
      const nextItems = state.items.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      saveLocalCart(nextItems);
      return {
        items: nextItems
      };
    }

    const newItem: CartItem = {
      variantId,
      name: product.name,
      image: product.thumbnail || '',
      price: Number(variant.price),
      size: variant.size.toString(),
      quantity: 1,
    };
    const nextItems = [...state.items, newItem];
    saveLocalCart(nextItems);
    return { items: nextItems };
  }),

  removeFromCartLocal: (variantId) => set((state) => {
    const nextItems = state.items.filter((item) => item.variantId !== variantId);
    saveLocalCart(nextItems);
    return {
      items: nextItems
    };
  }),

  updateQuantityLocal: (variantId, quantity) => set((state) => {
    const nextItems = state.items
      .map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.max(0, quantity) }
          : item
      )
      .filter(item => item.quantity > 0);

    saveLocalCart(nextItems);
    return {
      items: nextItems
    };
  }),

  loadCartFromLocal: () => {
    const savedCart = localStorage.getItem(LOCAL_CART_KEY);
    if (savedCart) {
      try {
        const items = JSON.parse(savedCart) as CartItem[];
        set({ items });
      } catch {
        localStorage.removeItem(LOCAL_CART_KEY);
      }
    }
  },

  totalPrice: () => {
    return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
  },

  totalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  }
}));