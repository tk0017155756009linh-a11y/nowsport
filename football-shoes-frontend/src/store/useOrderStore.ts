import { create } from 'zustand';
import { type Order, type CreateOrderRequest } from '../types';
import { ordersService } from '../api/orders.service';
import { getErrorMessage } from '../utils/apiError';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchMyOrders: () => Promise<void>;
  createOrder: (orderData: CreateOrderRequest) => Promise<Order>;
  getOrderById: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,

  fetchMyOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const orders = await ordersService.getMyOrders();
      set({ orders, isLoading: false });
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Failed to fetch orders'),
        isLoading: false
      });
    }
  },

  createOrder: async (orderData: CreateOrderRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newOrder = await ordersService.createOrder(orderData);
      set((state) => ({
        orders: [newOrder, ...state.orders],
        isLoading: false
      }));
      return newOrder;
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Failed to create order'),
        isLoading: false
      });
      throw error;
    }
  },

  getOrderById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const order = await ordersService.getOrderById(id);
      set({ currentOrder: order, isLoading: false });
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Failed to fetch order'),
        isLoading: false
      });
    }
  },

  clearError: () => {
    set({ error: null });
  }
}));