import { apiClient } from './apiClient.ts';
import type {
  Brand,
  Category,
  PaginationMeta,
  Product,
  Review,
} from '../types/store.types.ts';

export interface ProductQueryParams {
  search?: string;
  category?: string;
  brand?: string;
  featured?: boolean;
  offer?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  page?: number;
  limit?: number;
}

export const catalogService = {
  async getCategories(featured?: boolean): Promise<Category[]> {
    const res = await apiClient.get<{ success: boolean; data: Category[] }>(
      '/categories',
      { params: featured !== undefined ? { featured, includeCounts: true } : { includeCounts: true } }
    );
    return res.data.data;
  },

  async getBrands(): Promise<Brand[]> {
    const res = await apiClient.get<{ success: boolean; data: Brand[] }>('/brands');
    return res.data.data;
  },

  async getProducts(
    params: ProductQueryParams = {}
  ): Promise<{ products: Product[]; meta: PaginationMeta }> {
    const res = await apiClient.get<{
      success: boolean;
      data: Product[];
      meta: PaginationMeta;
    }>('/products', { params });
    return { products: res.data.data, meta: res.data.meta };
  },

  async getProductBySlug(slug: string): Promise<Product> {
    const res = await apiClient.get<{ success: boolean; data: Product }>(
      `/products/${encodeURIComponent(slug)}`
    );
    return res.data.data;
  },

  async getRelatedProducts(productId: string, limit = 4): Promise<Product[]> {
    const res = await apiClient.get<{ success: boolean; data: Product[] }>(
      `/products/${productId}/related`,
      { params: { limit } }
    );
    return res.data.data;
  },

  async getProductReviews(productId: string, page = 1): Promise<{ reviews: Review[]; meta: PaginationMeta }> {
    const res = await apiClient.get<{
      success: boolean;
      data: Review[];
      meta: PaginationMeta;
    }>(`/products/${productId}/reviews`, { params: { page, limit: 10 } });
    return { reviews: res.data.data, meta: res.data.meta };
  },

  async submitReview(
    productId: string,
    rating: number,
    comment: string,
    name?: string,
    email?: string
  ): Promise<Review> {
    const res = await apiClient.post<{ success: boolean; data: Review }>(
      `/products/${productId}/reviews`,
      { rating, comment, name, email }
    );
    return res.data.data;
  },
};
