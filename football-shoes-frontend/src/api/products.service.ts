import axiosClient from './axiosClient';
import { type Product, type PaginatedResponse } from '../types';

export const productsService = {
  async getAll(params?: { page?: number; limit?: number; categoryId?: string; search?: string }): Promise<PaginatedResponse<Product>> {
    const response = await axiosClient.get<Product[] | PaginatedResponse<Product>>('/products', { params });
    if (Array.isArray(response.data)) {
      const page = params?.page ?? 1;
      const limit = params?.limit ?? response.data.length;
      return {
        data: response.data,
        total: response.data.length,
        page,
        limit
      };
    }
    return response.data;
  },

  async getById(id: string): Promise<Product> {
    const response = await axiosClient.get<Product>(`/products/${id}`);
    return response.data;
  },

  async getByCategory(categoryId: string): Promise<Product[]> {
    const response = await axiosClient.get<Product[]>(`/products?categoryId=${categoryId}`);
    return response.data;
  },

  async create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const response = await axiosClient.post<Product>('/products', product);
    return response.data;
  },

  async update(id: string, product: Partial<Product>): Promise<Product> {
    const response = await axiosClient.patch<Product>(`/products/${id}`, product);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await axiosClient.delete(`/products/${id}`);
  },

  async uploadImage(id: string, file: File): Promise<Product> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await axiosClient.patch<Product>(`/products/${id}/upload-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};