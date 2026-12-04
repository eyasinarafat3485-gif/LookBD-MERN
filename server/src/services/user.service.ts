import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import type { UserRole } from '../types/express.js';

export interface PublicUserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  defaultAddress: string | null;
  isActive: boolean;
}

export class UserService {
  async getProfile(userId: string): Promise<PublicUserProfile> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return {
      id: user._id.toHexString(),
      name: user.name,
      email: user.email,
      role: user.role === 'admin' ? 'admin' : 'user',
      phone: user.phone ?? null,
      defaultAddress: user.defaultAddress ?? null,
      isActive: user.isActive !== false,
    };
  }

  async updateProfile(
    userId: string,
    payload: { name?: string; phone?: string | null; defaultAddress?: string | null }
  ): Promise<PublicUserProfile> {
    const updated = await userRepository.updateProfile(userId, payload);
    if (!updated) {
      throw new ApiError(404, 'User not found');
    }
    return {
      id: updated._id.toHexString(),
      name: updated.name,
      email: updated.email,
      role: updated.role === 'admin' ? 'admin' : 'user',
      phone: updated.phone ?? null,
      defaultAddress: updated.defaultAddress ?? null,
      isActive: updated.isActive !== false,
    };
  }

  async listAdminUsers(options: {
    role?: UserRole;
    skip: number;
    limit: number;
  }) {
    const { users, total } = await userRepository.findManyAdmin(options);
    return {
      users: users.map((u) => ({
        id: u._id.toHexString(),
        name: u.name,
        email: u.email,
        role: u.role === 'admin' ? ('admin' as const) : ('user' as const),
        phone: u.phone ?? null,
        isActive: u.isActive !== false,
        createdAt: u.createdAt,
      })),
      total,
    };
  }

  async updateAdminUser(
    targetUserId: string,
    actingAdminId: string,
    updates: { isActive?: boolean; role?: UserRole }
  ) {
    if (targetUserId === actingAdminId) {
      if (updates.isActive === false || updates.role === 'user') {
        throw new ApiError(400, 'You cannot deactivate or demote your own admin account');
      }
    }
    const updated = await userRepository.updateAdminUser(targetUserId, updates);
    if (!updated) throw new ApiError(404, 'User not found');

    return {
      id: updated._id.toHexString(),
      name: updated.name,
      email: updated.email,
      role: updated.role === 'admin' ? ('admin' as const) : ('user' as const),
      phone: updated.phone ?? null,
      isActive: updated.isActive !== false,
      createdAt: updated.createdAt,
    };
  }
}

export const userService = new UserService();
