import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import type { ImageAssetDoc } from './category.repository.js';

export interface BrandDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  logo: ImageAssetDoc | null;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class BrandRepository {
  private get col() {
    return getCollection<BrandDocument>(COLLECTIONS.BRANDS);
  }

  async findAll(activeOnly = true): Promise<BrandDocument[]> {
    return this.col
      .find(activeOnly ? { isActive: true } : {})
      .sort({ name: 1 })
      .toArray();
  }

  async findBySlug(slug: string, activeOnly = true): Promise<BrandDocument | null> {
    return this.col.findOne({
      slug,
      ...(activeOnly ? { isActive: true } : {}),
    });
  }

  async findById(id: string): Promise<BrandDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOne({ _id: new ObjectId(id) });
  }

  async create(
    data: Omit<BrandDocument, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<BrandDocument> {
    const now = new Date();
    const doc: BrandDocument = {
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
    updates: Partial<Omit<BrandDocument, '_id' | 'createdAt'>>
  ): Promise<BrandDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }

  async delete(id: string): Promise<BrandDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndDelete({ _id: new ObjectId(id) });
  }
}

export const brandRepository = new BrandRepository();
