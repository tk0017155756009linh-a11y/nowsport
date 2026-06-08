import { create } from 'zustand';
import { Product, Category, PaginatedResponse } from '../types';
import { productsService } from '../api/products.service';
import { categoriesService } from '../api/categories.service';
import { getErrorMessage } from '../utils/apiError';

interface ProductState {
  products: Product[];
  categories: Category[];
  selectedCategory: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };

  // Actions
  fetchProducts: (params?: { page?: number; limit?: number; categoryId?: string }) => Promise<void>;
  fetchCategories: () => Promise<void>;
  setSelectedCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;
  getProductById: (id: string) => Product | undefined;
  clearError: () => void;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: [],
  selectedCategory: null,
  searchQuery: '',
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0
  },

  fetchProducts: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const { selectedCategory, searchQuery, pagination } = get();
      const queryParams = {
        page: params.page || pagination.page,
        limit: params.limit || pagination.limit,
        categoryId: params.categoryId || selectedCategory || undefined,
        search: searchQuery || undefined
      };

      const response: PaginatedResponse<Product> = await productsService.getAll(queryParams);
      set({
        products: response.data,
        pagination: {
          page: response.page,
          limit: response.limit,
          total: response.total
        },
        isLoading: false
      });
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Failed to fetch products'),
        isLoading: false
      });
    }
  },

  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const categories = await categoriesService.getAll();
      set({ categories, isLoading: false });
    } catch (error: unknown) {
      set({
        error: getErrorMessage(error, 'Failed to fetch categories'),
        isLoading: false
      });
    }
  },

  setSelectedCategory: (categoryId) => {
    set({ selectedCategory: categoryId });
    get().fetchProducts({ categoryId: categoryId || undefined, page: 1 });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().fetchProducts({ page: 1 });
  },

  getProductById: (id) => {
    return get().products.find(product => product.id === id);
  },

  clearError: () => {
    set({ error: null });
  }
}));