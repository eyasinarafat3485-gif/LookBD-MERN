import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import type { ProductDocument } from '../repositories/product.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { wishlistRepository } from '../repositories/wishlist.repository.js';
import { ApiError } from '../utils/ApiError.js';

export class WishlistService {
  async getWishlistProducts(userId: string): Promise<ProductDocument[]> {
    const doc = await wishlistRepository.findByUserId(new ObjectId(userId));
    if (!doc || doc.productIds.length === 0) return [];

    return getCollection<ProductDocument>(COLLECTIONS.PRODUCTS)
      .find({ _id: { $in: doc.productIds }, isActive: true })
      .toArray();
  }

  async addProduct(userId: string, productId: string) {
    const product = await productRepository.findById(productId);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'Product not found');
    }
    await wishlistRepository.addProduct(new ObjectId(userId), product._id);
    return this.getWishlistProducts(userId);
  }

  async removeProduct(userId: string, productId: string) {
    await wishlistRepository.removeProduct(
      new ObjectId(userId),
      new ObjectId(productId)
    );
    return this.getWishlistProducts(userId);
  }
}

export const wishlistService = new WishlistService();
