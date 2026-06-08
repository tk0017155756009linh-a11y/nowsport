import axiosClient from './axiosClient';
import { type LoginRequest, type RegisterRequest, type AuthResponse, type User } from '../types';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await axiosClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  async register(userData: RegisterRequest): Promise<Partial<AuthResponse> & { user?: User }> {
    const response = await axiosClient.post<Partial<AuthResponse> & { user?: User }>('/auth/register', userData);
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await axiosClient.get<User>('/auth/profile');
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  setToken(token: string) {
    localStorage.setItem('token', token);
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setUser(user: User) {
    localStorage.setItem('user', JSON.stringify(user));
  }
};