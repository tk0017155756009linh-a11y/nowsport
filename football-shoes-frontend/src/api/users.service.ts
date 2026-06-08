import axiosClient from './axiosClient';
import { User } from '../types';

export const usersService = {
  async getAll(): Promise<User[]> {
    const response = await axiosClient.get<User[]>('/users');
    return response.data;
  },

  async getById(id: string): Promise<User> {
    const response = await axiosClient.get<User>(`/users/${id}`);
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await axiosClient.get<User>('/users/me');
    return response.data;
  },

  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await axiosClient.patch<User>('/users/me', userData);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await axiosClient.delete(`/users/${id}`);
  }
};