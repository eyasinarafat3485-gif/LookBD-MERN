export interface ImageAsset {
  url: string;
  publicId: string;
  isPrimary?: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: ImageAsset | null;
  isFeatured: boolean;
  sortOrder: number;
  productCount?: number;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: ImageAsset | null;
  description?: string | null;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  category?: Category | null;
  brandId?: string | null;
  brand?: Brand | null;
  regularPrice: number;
  salePrice?: number | null;
  images: ImageAsset[];
  variants?: ProductVariant[];
  stock: number;
  isFeatured: boolean;
  isOffer: boolean;
  averageRating: number;
  reviewCount: number;
}

export interface Review {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  image: string;
  unitPrice: number;
  regularPrice: number;
  stock: number;
  quantity: number;
  variant?: Record<string, string> | null;
}

export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'sslcommerz';
export type DeliveryZone = 'inside_dhaka' | 'outside_dhaka';

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  slug: string;
  sku: string;
  image: string;
  variant?: Record<string, string> | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  _id?: string;
  orderNumber: string;
  customer: {
    userId: string | null;
    name: string;
    phone: string;
    email?: string | null;
    address: string;
  };
  isGuestOrder: boolean;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  couponCode?: string | null;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  status: string;
  statusHistory?: Array<{ status: string; note?: string; changedAt: string }>;
  createdAt: string;
}
