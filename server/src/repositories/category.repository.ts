import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';

export interface ImageAssetDoc {
  url: string;
  publicId: string;
  isPrimary?: boolean;
}

export interface CategoryDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  description: string | null;
  image: ImageAssetDoc | null;
  parentId: ObjectId | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryWithCount extends CategoryDocument {
  productCount?: number;
}

export class CategoryRepository {
  private get col() {
    return getCollection<CategoryDocument>(COLLECTIONS.CATEGORIES);
  }

  async findAll(options: {
    activeOnly?: boolean;
    featured?: boolean;
    includeCounts?: boolean;
  }): Promise<CategoryWithCount[]> {
    const match: Record<string, unknown> = {};
    if (options.activeOnly) match.isActive = true;
    if (options.featured !== undefined) match.isFeatured = options.featured;

    if (!options.includeCounts) {
      return this.col.find(match).sort({ sortOrder: 1, name: 1 }).toArray();
    }

    const pipeline = [
      { $match: match },
      { $sort: { sortOrder: 1, name: 1 } },
      {
        $lookup: {
          from: COLLECTIONS.PRODUCTS,
          let: { catId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$categoryId', '$$catId'] },
                    { $eq: ['$isActive', true] },
                  ],
                },
              },
            },
            { $count: 'count' },
          ],
          as: 'productStats',
        },
      },
      {
        $lookup: {
          from: COLLECTIONS.PRODUCTS,
          let: { catId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$categoryId', '$$catId'] },
                    { $eq: ['$isActive', true] },
                  ],
                },
              },
            },
            { $sort: { isFeatured: -1, createdAt: -1 } },
            { $limit: 1 },
            { $project: { images: 1 } },
          ],
          as: 'sampleProduct',
        },
      },
      {
        $addFields: {
          productCount: {
            $ifNull: [{ $arrayElemAt: ['$productStats.count', 0] }, 0],
          },
          image: {
            $ifNull: [
              '$image',
              {
                $arrayElemAt: [
                  { $ifNull: [{ $arrayElemAt: ['$sampleProduct.images', 0] }, []] },
                  0,
                ],
              },
            ],
          },
        },
      },
      { $project: { productStats: 0, sampleProduct: 0 } },
    ];

    return this.col.aggregate<CategoryWithCount>(pipeline).toArray();
  }

  async findBySlug(slug: string, activeOnly = true): Promise<CategoryDocument | null> {
    return this.col.findOne({
      slug,
      ...(activeOnly ? { isActive: true } : {}),
    });
  }

  async findById(id: string): Promise<CategoryDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOne({ _id: new ObjectId(id) });
  }

  async create(
    data: Omit<CategoryDocument, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<CategoryDocument> {
    const now = new Date();
    const doc: CategoryDocument = {
      _id: new ObjectId(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    await this.col.insertOne(doc);
    return doc;
  }

  async update(
    id: string,
    updates: Partial<Omit<CategoryDocument, '_id' | 'createdAt'>>
  ): Promise<CategoryDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }

  async delete(id: string): Promise<CategoryDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndDelete({ _id: new ObjectId(id) });
  }
}

export const categoryRepository = new CategoryRepository();
