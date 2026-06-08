import axiosClient from './axiosClient';
import { CartResponse, AddToCartRequest, CartItem } from '../types';

export const cartService = {
  async getCart(): Promise<CartResponse> {
    const response = await axiosClient.get<CartResponse>('/cart');
    return response.data;
  },

  async addToCart(data: AddToCartRequest): Promise<CartResponse> {
    const response = await axiosClient.post<CartResponse>('/cart/add', data);
    return response.data;
  },

  async removeFromCart(itemId: string): Promise<void> {
    await axiosClient.delete(`/cart/item/${itemId}`);
  },

  async updateQuantity(itemId: string, quantity: number): Promise<CartItem> {
    const response = await axiosClient.patch<CartItem>(`/cart/item/${itemId}`, { quantity });
    return response.data;
  }
};