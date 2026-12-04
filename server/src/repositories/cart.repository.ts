import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';

export interface CartItemDoc {
  productId: ObjectId;
  variant: Record<string, string> | null;
  quantity: number;
  addedAt: Date;
}

export interface CartDocument {
  _id: ObjectId;
  userId: ObjectId;
  items: CartItemDoc[];
  couponCode: string | null;
  updatedAt: Date;
}

export class CartRepository {
  private get col() {
    return getCollection<CartDocument>(COLLECTIONS.CARTS);
  }

  async findByUserId(userId: ObjectId): Promise<CartDocument | null> {
    return this.col.findOne({ userId });
  }

  async saveItems(
    userId: ObjectId,
    items: CartItemDoc[],
    couponCode: string | null = null
  ): Promise<CartDocument> {
    const now = new Date();
    const res = await this.col.findOneAndUpdate(
      { userId },
      {
        $set: { items, couponCode, updatedAt: now },
        $setOnInsert: { _id: new ObjectId(), userId },
      },
      { upsert: true, returnDocument: 'after' }
    );
    return res!;
  }

  async clearCart(userId: ObjectId): Promise<void> {
    await this.col.updateOne(
      { userId },
      { $set: { items: [], couponCode: null, updatedAt: new Date() } }
    );
  }
}

export const cartRepository = new CartRepository();
