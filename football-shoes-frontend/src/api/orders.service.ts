import axiosClient from './axiosClient';
import { type Order, type CreateOrderRequest } from '../types';
import { OrderStatus } from '../types';

export const ordersService = {
  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    const response = await axiosClient.post<Order>('/orders', orderData);
    return response.data;
  },

  async getMyOrders(): Promise<Order[]> {
    const response = await axiosClient.get<Order[]>('/orders/me');
    return response.data;
  },

  async getOrderById(id: string): Promise<Order> {
    const response = await axiosClient.get<Order>(`/orders/${id}`);
    return response.data;
  },

  async getAllOrders(): Promise<Order[]> {
    const response = await axiosClient.get<Order[]>('/orders');
    return response.data;
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    const response = await axiosClient.patch<Order>(`/orders/${id}/status`, { status });
    return response.data;
  }
};