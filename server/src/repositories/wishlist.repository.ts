import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';

export interface WishlistDocument {
  _id: ObjectId;
  userId: ObjectId;
  productIds: ObjectId[];
  updatedAt: Date;
}

export class WishlistRepository {
  private get col() {
    return getCollection<WishlistDocument>(COLLECTIONS.WISHLISTS);
  }

  async findByUserId(userId: ObjectId): Promise<WishlistDocument | null> {
    return this.col.findOne({ userId });
  }

  async addProduct(userId: ObjectId, productId: ObjectId): Promise<void> {
    await this.col.updateOne(
      { userId },
      {
        $addToSet: { productIds: productId },
        $set: { updatedAt: new Date() },
        $setOnInsert: { _id: new ObjectId(), userId },
      },
      { upsert: true }
    );
  }

  async removeProduct(userId: ObjectId, productId: ObjectId): Promise<void> {
    await this.col.updateOne(
      { userId },
      {
        $pull: { productIds: productId },
        $set: { updatedAt: new Date() },
      }
    );
  }
}

export const wishlistRepository = new WishlistRepository();
