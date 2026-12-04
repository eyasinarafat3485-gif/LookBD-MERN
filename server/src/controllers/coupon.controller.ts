import type { Request, Response } from 'express';
import { couponService } from '../services/coupon.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  assertEnum,
  assertNonEmptyString,
  assertNumberRange,
  assertValidObjectId,
} from '../utils/validators.js';

export const applyCoupon = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const code = assertNonEmptyString(body.code, 'code', 2, 40).toUpperCase();
  const subtotal = assertNumberRange(body.subtotal, 'subtotal', 0);

  const { coupon, discountAmount } = await couponService.validateAndCalculate(
    code,
    subtotal
  );

  return sendSuccess(res, {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
  });
});

export const getAdminCoupons = asyncHandler(async (_req: Request, res: Response) => {
  const coupons = await couponService.listAdminCoupons();
  return sendSuccess(res, coupons);
});

export const createAdminCoupon = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const code = assertNonEmptyString(body.code, 'code', 2, 40).toUpperCase();
  const discountType = assertEnum(
    body.discountType,
    ['percent', 'fixed'] as const,
    'discountType'
  );
  const discountValue = assertNumberRange(
    body.discountValue,
    'discountValue',
    1,
    discountType === 'percent' ? 100 : 1000000
  );
  const minOrderAmount =
    body.minOrderAmount !== undefined
      ? assertNumberRange(body.minOrderAmount, 'minOrderAmount', 0)
      : 0;
  const maxDiscount =
    body.maxDiscount !== undefined && body.maxDiscount !== null && body.maxDiscount !== ''
      ? assertNumberRange(body.maxDiscount, 'maxDiscount', 1)
      : null;
  const usageLimit =
    body.usageLimit !== undefined && body.usageLimit !== null && body.usageLimit !== ''
      ? assertNumberRange(body.usageLimit, 'usageLimit', 1, 1000000, true)
      : null;
  const expiresAt =
    typeof body.expiresAt === 'string' && body.expiresAt
      ? new Date(body.expiresAt)
      : null;

  const created = await couponService.createCoupon({
    code,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscount,
    usageLimit,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    expiresAt,
  });
  return sendSuccess(res, created, 201, 'Coupon created');
});

export const updateAdminCoupon = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'coupon id').toHexString();
  const body = req.body as Record<string, unknown>;
  const updates: Parameters<typeof couponService.updateCoupon>[1] = {};

  if (body.code !== undefined) {
    updates.code = assertNonEmptyString(body.code, 'code', 2, 40).toUpperCase();
  }
  if (body.discountType !== undefined) {
    updates.discountType = assertEnum(
      body.discountType,
      ['percent', 'fixed'] as const,
      'discountType'
    );
  }
  if (body.discountValue !== undefined) {
    updates.discountValue = assertNumberRange(body.discountValue, 'discountValue', 1);
  }
  if (body.minOrderAmount !== undefined) {
    updates.minOrderAmount = assertNumberRange(
      body.minOrderAmount,
      'minOrderAmount',
      0
    );
  }
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);

  const updated = await couponService.updateCoupon(id, updates);
  return sendSuccess(res, updated, 200, 'Coupon updated');
});

export const deleteAdminCoupon = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'coupon id').toHexString();
  await couponService.deleteCoupon(id);
  return sendSuccess(res, { deleted: true }, 200, 'Coupon deleted');
});
