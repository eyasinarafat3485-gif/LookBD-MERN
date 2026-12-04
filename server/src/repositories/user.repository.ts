import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import type { UserRole } from '../types/express.js';

export interface UserDocument {
  _id: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: UserRole;
  phone?: string | null;
  defaultAddress?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string | null;
  defaultAddress?: string | null;
}

export class UserRepository {
  private get col() {
    return getCollection<UserDocument>(COLLECTIONS.USERS);
  }

  async findById(id: string): Promise<UserDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOne({ _id: new ObjectId(id) });
  }

  async updateProfile(
    id: string,
    input: UpdateProfileInput
  ): Promise<UserDocument | null> {
    if (!ObjectId.isValid(id)) return null;

    const updateFields: Partial<UserDocument> = {
      updatedAt: new Date(),
    };
    if (input.name !== undefined) updateFields.name = input.name;
    if (input.phone !== undefined) updateFields.phone = input.phone;
    if (input.defaultAddress !== undefined) {
      updateFields.defaultAddress = input.defaultAddress;
    }

    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateFields },
      { returnDocument: 'after' }
    );
  }

  async findManyAdmin(options: {
    role?: UserRole;
    skip: number;
    limit: number;
  }): Promise<{ users: UserDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (options.role) filter.role = options.role;

    const [users, total] = await Promise.all([
      this.col
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(options.skip)
        .limit(options.limit)
        .toArray(),
      this.col.countDocuments(filter),
    ]);
    return { users, total };
  }

  async updateAdminUser(
    id: string,
    updates: { isActive?: boolean; role?: UserRole }
  ): Promise<UserDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }
}

export const userRepository = new UserRepository();
