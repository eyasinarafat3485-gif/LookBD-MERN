import { apiClient } from './apiClient.ts';
import type {
  Brand,
  Category,
  ImageAsset,
  OrderRecord,
  PaginationMeta,
  Product,
} from '../types/store.types.ts';

export interface AdminStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  lowStockProducts: Array<{
    _id: string;
    title: string;
    sku: string;
    stock: number;
    regularPrice: number;
    isActive: boolean;
  }>;
  statusBreakdown: Record<string, number>;
  recentOrders: OrderRecord[];
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CouponRecord {
  _id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const res = await apiClient.get<{ success: boolean; data: AdminStats }>('/admin/stats');
    return res.data.data;
  },

  async uploadImage(file: File, folder = 'lookbd/products'): Promise<ImageAsset> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    const res = await apiClient.post<{ success: boolean; data: ImageAsset }>(
      '/admin/upload',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data.data;
  },

  async getProducts(page = 1, search = '', limit = 10) {
    const res = await apiClient.get<{
      success: boolean;
      data: Product[];
      meta: PaginationMeta;
    }>('/admin/products', {
      params: { page, limit, search: search || undefined },
    });
    return { products: res.data.data, meta: res.data.meta };
  },

  async createProduct(payload: Record<string, unknown>) {
    const res = await apiClient.post<{ success: boolean; data: Product }>(
      '/admin/products',
      payload
    );
    return res.data.data;
  },

  async updateProduct(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<{ success: boolean; data: Product }>(
      `/admin/products/${id}`,
      payload
    );
    return res.data.data;
  },

  async deleteProduct(id: string) {
    await apiClient.delete(`/admin/products/${id}`);
  },

  async getCategories(): Promise<Category[]> {
    const res = await apiClient.get<{ success: boolean; data: Category[] }>(
      '/admin/categories'
    );
    return res.data.data;
  },

  async createCategory(payload: Record<string, unknown>) {
    const res = await apiClient.post<{ success: boolean; data: Category }>(
      '/admin/categories',
      payload
    );
    return res.data.data;
  },

  async deleteCategory(id: string) {
    await apiClient.delete(`/admin/categories/${id}`);
  },

  async getBrands(): Promise<Brand[]> {
    const res = await apiClient.get<{ success: boolean; data: Brand[] }>('/admin/brands');
    return res.data.data;
  },

  async createBrand(payload: Record<string, unknown>) {
    const res = await apiClient.post<{ success: boolean; data: Brand }>(
      '/admin/brands',
      payload
    );
    return res.data.data;
  },

  async deleteBrand(id: string) {
    await apiClient.delete(`/admin/brands/${id}`);
  },

  async getOrders(page = 1, status = '') {
    const res = await apiClient.get<{
      success: boolean;
      data: OrderRecord[];
      meta: PaginationMeta;
    }>('/admin/orders', {
      params: { page, limit: 20, status: status || undefined },
    });
    return { orders: res.data.data, meta: res.data.meta };
  },

  async updateOrderStatus(
    id: string,
    status: string,
    paymentStatus?: string,
    note?: string
  ) {
    const res = await apiClient.patch<{ success: boolean; data: OrderRecord }>(
      `/admin/orders/${id}/status`,
      { status, paymentStatus, note }
    );
    return res.data.data;
  },

  async getUsers(page = 1) {
    const res = await apiClient.get<{
      success: boolean;
      data: AdminUserRecord[];
      meta: PaginationMeta;
    }>('/admin/users', { params: { page, limit: 20 } });
    return { users: res.data.data, meta: res.data.meta };
  },

  async updateUser(id: string, payload: { isActive?: boolean; role?: 'user' | 'admin' }) {
    const res = await apiClient.patch<{ success: boolean; data: AdminUserRecord }>(
      `/admin/users/${id}`,
      payload
    );
    return res.data.data;
  },

  async getCoupons(): Promise<CouponRecord[]> {
    const res = await apiClient.get<{ success: boolean; data: CouponRecord[] }>(
      '/admin/coupons'
    );
    return res.data.data;
  },

  async createCoupon(payload: Record<string, unknown>) {
    const res = await apiClient.post<{ success: boolean; data: CouponRecord }>(
      '/admin/coupons',
      payload
    );
    return res.data.data;
  },

  async toggleCoupon(id: string, isActive: boolean) {
    const res = await apiClient.patch<{ success: boolean; data: CouponRecord }>(
      `/admin/coupons/${id}`,
      { isActive }
    );
    return res.data.data;
  },

  async deleteCoupon(id: string) {
    await apiClient.delete(`/admin/coupons/${id}`);
  },
};
