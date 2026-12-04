import type { Request, Response } from 'express';
import { userService } from '../services/user.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPaginated, sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import {
  assertBdPhone,
  assertEnum,
  assertNonEmptyString,
  assertValidObjectId,
  parsePagination,
} from '../utils/validators.js';

export const getCurrentProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }
  const profile = await userService.getProfile(req.user.id);
  return sendSuccess(res, profile);
});

export const updateCurrentProfile = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const body = req.body as Record<string, unknown>;
    const updates: {
      name?: string;
      phone?: string | null;
      defaultAddress?: string | null;
    } = {};

    if (body.name !== undefined) {
      updates.name = assertNonEmptyString(body.name, 'name', 2, 80);
    }
    if (body.phone !== undefined) {
      updates.phone =
        body.phone === null || body.phone === ''
          ? null
          : assertBdPhone(body.phone, 'phone');
    }
    if (body.defaultAddress !== undefined) {
      updates.defaultAddress =
        body.defaultAddress === null || body.defaultAddress === ''
          ? null
          : assertNonEmptyString(body.defaultAddress, 'defaultAddress', 5, 300);
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, 'No valid profile fields provided to update');
    }

    const updated = await userService.updateProfile(req.user.id, updates);
    return sendSuccess(res, updated, 200, 'Profile updated');
  }
);

export const verifyAdminAccess = asyncHandler(async (req: Request, res: Response) => {
  return sendSuccess(res, {
    authorized: true,
    role: req.user?.role ?? 'admin',
  });
});

export const getAdminUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 20, 100);
  const role =
    req.query.role !== undefined
      ? assertEnum(req.query.role, ['user', 'admin'] as const, 'role')
      : undefined;

  const { users, total } = await userService.listAdminUsers({ role, skip, limit });
  return sendPaginated(res, users, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const updateAdminUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const id = assertValidObjectId(req.params.id, 'user id').toHexString();
  const body = req.body as Record<string, unknown>;

  const updates: { isActive?: boolean; role?: 'user' | 'admin' } = {};
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);
  if (body.role !== undefined) {
    updates.role = assertEnum(body.role, ['user', 'admin'] as const, 'role');
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid user fields provided');
  }

  const updated = await userService.updateAdminUser(id, req.user.id, updates);
  return sendSuccess(res, updated, 200, 'User updated');
});
