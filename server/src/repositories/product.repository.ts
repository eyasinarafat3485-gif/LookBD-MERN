import { ObjectId, type Sort } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import { escapeRegex } from '../utils/validators.js';
import type { ImageAssetDoc } from './category.repository.js';

export interface ProductVariantDoc {
  name: string;
  options: string[];
}

export interface ProductDocument {
  _id: ObjectId;
  title: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  categoryId: ObjectId;
  brandId: ObjectId | null;
  regularPrice: number;
  salePrice: number | null;
  images: ImageAssetDoc[];
  variants: ProductVariantDoc[];
  stock: number;
  isFeatured: boolean;
  isOffer: boolean;
  isActive: boolean;
  averageRating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilterOptions {
  search?: string;
  categoryId?: ObjectId;
  brandId?: ObjectId;
  featured?: boolean;
  offer?: boolean;
  minPrice?: number;
  maxPrice?: number;
  activeOnly?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  skip: number;
  limit: number;
}

export class ProductRepository {
  private get col() {
    return getCollection<ProductDocument>(COLLECTIONS.PRODUCTS);
  }

  async findMany(
    opts: ProductFilterOptions
  ): Promise<{ products: ProductDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (opts.activeOnly !== false) {
      filter.isActive = true;
    }
    if (opts.categoryId) filter.categoryId = opts.categoryId;
    if (opts.brandId) filter.brandId = opts.brandId;
    if (opts.featured !== undefined) filter.isFeatured = opts.featured;
    if (opts.offer !== undefined) filter.isOffer = opts.offer;

    if (opts.search) {
      const safe = escapeRegex(opts.search);
      filter.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { shortDescription: { $regex: safe, $options: 'i' } },
        { sku: { $regex: safe, $options: 'i' } },
      ];
    }

    if (opts.minPrice !== undefined || opts.maxPrice !== undefined) {
      const priceRange: Record<string, number> = {};
      if (opts.minPrice !== undefined) priceRange.$gte = opts.minPrice;
      if (opts.maxPrice !== undefined) priceRange.$lte = opts.maxPrice;
      filter.$or = [
        ...(Array.isArray(filter.$or) ? filter.$or : []),
      ];
      // Filter using effective price expression
      const minCond =
        opts.minPrice !== undefined
          ? [{ $gte: [{ $ifNull: ['$salePrice', '$regularPrice'] }, opts.minPrice] }]
          : [];
      const maxCond =
        opts.maxPrice !== undefined
          ? [{ $lte: [{ $ifNull: ['$salePrice', '$regularPrice'] }, opts.maxPrice] }]
          : [];
      filter.$expr = { $and: [...minCond, ...maxCond] };
      if (Array.isArray(filter.$or) && filter.$or.length === 0) {
        delete filter.$or;
      }
    }

    let sortStage: Sort = { createdAt: -1 };
    if (opts.sort === 'price_asc') sortStage = { regularPrice: 1 };
    if (opts.sort === 'price_desc') sortStage = { regularPrice: -1 };
    if (opts.sort === 'rating') sortStage = { averageRating: -1, reviewCount: -1 };

    const [products, total] = await Promise.all([
      this.col.find(filter).sort(sortStage).skip(opts.skip).limit(opts.limit).toArray(),
      this.col.countDocuments(filter),
    ]);

    return { products, total };
  }

  async findBySlug(slug: string, activeOnly = true): Promise<ProductDocument | null> {
    return this.col.findOne({
      slug,
      ...(activeOnly ? { isActive: true } : {}),
    });
  }

  async findById(id: string): Promise<ProductDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOne({ _id: new ObjectId(id) });
  }

  async findRelated(
    productId: ObjectId,
    categoryId: ObjectId,
    limit: number
  ): Promise<ProductDocument[]> {
    return this.col
      .find({
        _id: { $ne: productId },
        categoryId,
        isActive: true,
      })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .toArray();
  }

  async create(
    data: Omit<
      ProductDocument,
      '_id' | 'averageRating' | 'reviewCount' | 'createdAt' | 'updatedAt'
    >
  ): Promise<ProductDocument> {
    const now = new Date();
    const doc: ProductDocument = {
      _id: new ObjectId(),
      ...data,
      averageRating: 0,
      reviewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    await this.col.insertOne(doc);
    return doc;
  }

  async update(
    id: string,
    updates: Partial<Omit<ProductDocument, '_id' | 'createdAt'>>
  ): Promise<ProductDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }

  async delete(id: string): Promise<ProductDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndDelete({ _id: new ObjectId(id) });
  }

  async updateRatingStats(
    productId: ObjectId,
    averageRating: number,
    reviewCount: number
  ): Promise<void> {
    await this.col.updateOne(
      { _id: productId },
      { $set: { averageRating, reviewCount, updatedAt: new Date() } }
    );
  }
}

export const productRepository = new ProductRepository();
