// Định nghĩa kiểu dữ liệu cho Sản phẩm
export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  brand?: string;
  thumbnail?: string;
  categoryId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  variants?: ProductVariant[];
}

// Định nghĩa kiểu dữ liệu cho Biến thể sản phẩm (Size, Giá, Kho)
export interface ProductVariant {
  id: string;
  productId: string;
  size: number;
  price: number; // Backend trả về Decimal, Frontend nhận là number
  stock: number;
  sku: string;
  createdAt: string;
  updatedAt: string;
  product?: Product;
}

// Định nghĩa kiểu dữ liệu cho Danh mục
export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  products?: Product[];
}

// Định nghĩa kiểu dữ liệu cho Người dùng
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  carts?: Cart[];
  orders?: Order[];
  addresses?: Address[];
}

export const UserRole = {
  USER: 'USER',
  ADMIN: 'ADMIN'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

// Định nghĩa kiểu dữ liệu cho Giỏ hàng
export interface Cart {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
  items?: CartItem[];
}

export interface CartItem {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
  cart?: Cart;
  variant?: ProductVariant;
}

// Định nghĩa kiểu dữ liệu cho Đơn hàng
export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  receiverName: string;
  phone: string;
  shippingAddress: string;
  status: OrderStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  order?: Order;
  variant?: ProductVariant;
}

export const OrderStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  SHIPPING: 'SHIPPING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

// Định nghĩa kiểu dữ liệu cho Địa chỉ
export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  street: string;
  ward?: string;
  district: string;
  city: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

// Cart API types
export interface AddToCartRequest {
  variantId: string;
  quantity: number;
}

export interface CartResponse {
  id: string;
  userId: string;
  items: CartItem[];
}

// Order API types
export interface CreateOrderRequest {
  receiverName: string;
  phone: string;
  shippingAddress: string;
  note?: string;
}