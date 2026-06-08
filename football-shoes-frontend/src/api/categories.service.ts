import axiosClient from './axiosClient';
import { Category } from '../types';

export const categoriesService = {
  async getAll(): Promise<Category[]> {
    const response = await axiosClient.get<Category[]>('/categories');
    return response.data;
  },

  async getById(id: string): Promise<Category> {
    const response = await axiosClient.get<Category>(`/categories/${id}`);
    return response.data;
  },

  async create(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const response = await axiosClient.post<Category>('/categories', category);
    return response.data;
  },

  async update(id: string, category: Partial<Category>): Promise<Category> {
    const response = await axiosClient.patch<Category>(`/categories/${id}`, category);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await axiosClient.delete(`/categories/${id}`);
  }
};