import { getDb } from './db.js';
import { COLLECTIONS } from './collections.js';

export async function ensureIndexes(): Promise<void> {
  const db = getDb();

  await Promise.all([
    // Categories
    db.collection(COLLECTIONS.CATEGORIES).createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { isActive: 1, sortOrder: 1 } },
      { key: { isFeatured: 1 } },
    ]),

    // Brands
    db.collection(COLLECTIONS.BRANDS).createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { name: 1 }, unique: true },
    ]),

    // Products
    db.collection(COLLECTIONS.PRODUCTS).createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { sku: 1 }, unique: true },
      { key: { categoryId: 1, isActive: 1, createdAt: -1 } },
      { key: { brandId: 1, isActive: 1 } },
      { key: { isFeatured: 1, isActive: 1 } },
      { key: { isOffer: 1, isActive: 1 } },
      { key: { regularPrice: 1, salePrice: 1 } },
      { key: { title: 'text', shortDescription: 'text' } },
    ]),

    // Carts
    db.collection(COLLECTIONS.CARTS).createIndexes([
      {
        key: { userId: 1 },
        unique: true,
        partialFilterExpression: { userId: { $type: 'objectId' } },
      },
      {
        key: { guestSessionId: 1 },
        unique: true,
        partialFilterExpression: { guestSessionId: { $type: 'string' } },
      },
    ]),

    // Orders
    db.collection(COLLECTIONS.ORDERS).createIndexes([
      { key: { orderNumber: 1 }, unique: true },
      { key: { 'customer.userId': 1, createdAt: -1 } },
      { key: { 'customer.phone': 1, orderNumber: 1 } },
      { key: { status: 1, createdAt: -1 } },
      { key: { isGuestOrder: 1, createdAt: -1 } },
    ]),

    // Guest Order Tracking OTPs (TTL auto-cleanup)
    db.collection(COLLECTIONS.ORDER_TRACKING_OTPS).createIndexes([
      { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
      { key: { orderNumber: 1, phone: 1 } },
    ]),

    // Reviews (replace old non-partial index if present)
    db.collection(COLLECTIONS.REVIEWS)
      .dropIndex('productId_1_userId_1')
      .catch(() => {})
      .then(() =>
        db.collection(COLLECTIONS.REVIEWS).createIndexes([
          { key: { productId: 1, createdAt: -1 } },
          {
            key: { productId: 1, userId: 1 },
            unique: true,
            partialFilterExpression: { userId: { $type: 'objectId' } },
          },
        ])
      ),

    // Coupons
    db.collection(COLLECTIONS.COUPONS).createIndexes([
      { key: { code: 1 }, unique: true },
      { key: { isActive: 1, expiresAt: 1 } },
    ]),
  ]);
}
