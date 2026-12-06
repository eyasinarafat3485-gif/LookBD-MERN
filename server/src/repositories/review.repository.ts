import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';

export interface ReviewDocument {
  _id: ObjectId;
  productId: ObjectId;
  userId: ObjectId | null;
  userName: string;
  userEmail?: string | null;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class ReviewRepository {
  private get col() {
    return getCollection<ReviewDocument>(COLLECTIONS.REVIEWS);
  }

  async findByProduct(
    productId: ObjectId,
    skip: number,
    limit: number
  ): Promise<{ reviews: ReviewDocument[]; total: number }> {
    const [reviews, total] = await Promise.all([
      this.col
        .find({ productId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      this.col.countDocuments({ productId }),
    ]);
    return { reviews, total };
  }
async findAll(limit = 12): Promise<ReviewDocument[]> {
    return this.col
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }
  async create(
    data: Omit<ReviewDocument, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<ReviewDocument> {
    const now = new Date();
    const doc: ReviewDocument = {
      _id: new ObjectId(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    await this.col.insertOne(doc);
    return doc;
  }

  async getRatingSummary(
    productId: ObjectId
  ): Promise<{ averageRating: number; reviewCount: number }> {
    const result = await this.col
      .aggregate<{ _id: null; avg: number; count: number }>([
        { $match: { productId } },
        {
          $group: {
            _id: null,
            avg: { $avg: '$rating' },
            count: { $sum: 1 },
          },
        },
      ])
      .toArray();

    if (result.length === 0) {
      return { averageRating: 0, reviewCount: 0 };
    }

    return {
      averageRating: Math.round(result[0].avg * 10) / 10,
      reviewCount: result[0].count,
    };
  }

  async hasDeliveredPurchase(
    userId: ObjectId,
    productId: ObjectId
  ): Promise<boolean> {
    const match = await getCollection(COLLECTIONS.ORDERS).findOne({
      'customer.userId': userId,
      'items.productId': productId,
      status: 'delivered',
    });
    return Boolean(match);
  }
}

export const reviewRepository = new ReviewRepository();
