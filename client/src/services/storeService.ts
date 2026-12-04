import { apiClient } from './apiClient.ts';
import type { CartItem, DeliveryZone, OrderRecord, PaymentMethod } from '../types/store.types.ts';

export const cartService = {
  async getCart() {
    const res = await apiClient.get<{ success: boolean; data: { items: CartItem[]; couponCode?: string | null } }>('/cart');
    return res.data.data;
  },

  async addItem(productId: string, quantity: number, variant?: Record<string, string> | null) {
    const res = await apiClient.post<{ success: boolean; data: { items: CartItem[] } }>('/cart/items', {
      productId,
      quantity,
      variant,
    });
    return res.data.data;
  },

  async updateItem(productId: string, quantity: number, variant?: Record<string, string> | null) {
    const res = await apiClient.patch<{ success: boolean; data: { items: CartItem[] } }>(
      `/cart/items/${productId}`,
      { quantity, variant }
    );
    return res.data.data;
  },

  async removeItem(productId: string, variant?: Record<string, string> | null) {
    const res = await apiClient.delete<{ success: boolean; data: { items: CartItem[] } }>(
      `/cart/items/${productId}`,
      { params: variant ? { variant: JSON.stringify(variant) } : undefined }
    );
    return res.data.data;
  },

  async mergeGuestCart(items: Array<{ productId: string; quantity: number; variant?: Record<string, string> | null }>) {
    const res = await apiClient.post<{ success: boolean; data: { items: CartItem[] } }>('/cart/merge', {
      items,
    });
    return res.data.data;
  },

  async validateCart(items: Array<{ productId: string; quantity: number; variant?: Record<string, string> | null }>) {
    const res = await apiClient.post<{
      success: boolean;
      data: { items: CartItem[]; subtotal: number };
    }>('/cart/validate', { items });
    return res.data.data;
  },

  async applyCoupon(code: string, subtotal: number) {
    const res = await apiClient.post<{
      success: boolean;
      data: { code: string; discountType: string; discountValue: number; discountAmount: number };
    }>('/coupons/apply', { code, subtotal });
    return res.data.data;
  },
};

export interface CreateOrderPayload {
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
  };
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  items: Array<{
    productId: string;
    quantity: number;
    variant?: Record<string, string> | null;
  }>;
}

export const orderService = {
  async createOrder(payload: CreateOrderPayload) {
    const res = await apiClient.post<{ success: boolean; data: OrderRecord }>('/orders', payload);
    return res.data.data;
  },

  async getMyOrders(page = 1) {
    const res = await apiClient.get<{ success: boolean; data: OrderRecord[] }>('/orders/my', {
      params: { page, limit: 10 },
    });
    return res.data.data;
  },

  async getOrderByNumber(orderNumber: string) {
    const res = await apiClient.get<{ success: boolean; data: OrderRecord }>(
      `/orders/${encodeURIComponent(orderNumber)}`
    );
    return res.data.data;
  },

  async requestTrackingOtp(orderNumber: string, phone: string) {
    const res = await apiClient.post<{ success: boolean; message: string }>(
      '/orders/track/request-otp',
      { orderNumber, phone }
    );
    return res.data;
  },

  async verifyTrackingOtp(orderNumber: string, phone: string, otp: string) {
    const res = await apiClient.post<{
      success: boolean;
      data: OrderRecord & { maskedPhone?: string };
    }>('/orders/track/verify-otp', { orderNumber, phone, otp });
    return res.data.data;
  },
};

export const wishlistService = {
  async getWishlist() {
    const res = await apiClient.get<{ success: boolean; data: { products: import('../types/store.types.ts').Product[] } }>('/wishlist');
    return res.data.data.products;
  },

  async addProduct(productId: string) {
    await apiClient.post(`/wishlist/${productId}`);
  },

  async removeProduct(productId: string) {
    await apiClient.delete(`/wishlist/${productId}`);
  },
};
