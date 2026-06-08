import { create } from 'zustand';
import { type User } from '../types';
import { authService } from '../api/auth.service';
import { getErrorMessage } from '../utils/apiError';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  loadUser: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login({ email, password });
      authService.setToken(response.access_token);
      authService.setUser(response.user);
      set({
        user: response.user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false
      });
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Login failed'),
        isLoading: false
      });
      throw error;
    }
  },

  register: async (email: string, password: string, fullName: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register({ email, password, fullName });
      let token = response.access_token;
      let user = response.user;
      if (!token || !user) {
        const loginResponse = await authService.login({ email, password });
        token = loginResponse.access_token;
        user = loginResponse.user;
      }

      authService.setToken(token);
      authService.setUser(user);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      });
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Registration failed'),
        isLoading: false
      });
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null
    });
  },

  loadUser: () => {
    const token = authService.getToken();
    const user = authService.getUser();
    if (token) {
      set({
        user,
        token,
        isAuthenticated: true
      });
    } else {
      set({
        user: null,
        token: null,
        isAuthenticated: false
      });
    }
  },

  clearError: () => {
    set({ error: null });
  }
}));