import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';

export interface CouponDocument {
  _id: ObjectId;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CouponRepository {
  private get col() {
    return getCollection<CouponDocument>(COLLECTIONS.COUPONS);
  }

  async findByCode(code: string): Promise<CouponDocument | null> {
    return this.col.findOne({ code: code.trim().toUpperCase() });
  }

  async incrementUsage(id: ObjectId): Promise<void> {
    await this.col.updateOne(
      { _id: id },
      { $inc: { usedCount: 1 }, $set: { updatedAt: new Date() } }
    );
  }

  async findAll(): Promise<CouponDocument[]> {
    return this.col.find().sort({ createdAt: -1 }).toArray();
  }

  async create(
    data: Omit<CouponDocument, '_id' | 'usedCount' | 'createdAt' | 'updatedAt'>
  ): Promise<CouponDocument> {
    const now = new Date();
    const doc: CouponDocument = {
      _id: new ObjectId(),
      ...data,
      code: data.code.trim().toUpperCase(),
      usedCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    await this.col.insertOne(doc);
    return doc;
  }

  async update(
    id: string,
    updates: Partial<Omit<CouponDocument, '_id' | 'createdAt'>>
  ): Promise<CouponDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }

  async delete(id: string): Promise<CouponDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndDelete({ _id: new ObjectId(id) });
  }
}

export const couponRepository = new CouponRepository();
