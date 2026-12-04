import { couponRepository, type CouponDocument } from '../repositories/coupon.repository.js';
import { ApiError } from '../utils/ApiError.js';

export class CouponService {
  async validateAndCalculate(
    code: string,
    subtotal: number
  ): Promise<{
    coupon: CouponDocument;
    discountAmount: number;
  }> {
    const coupon = await couponRepository.findByCode(code);
    if (!coupon) {
      throw new ApiError(404, 'Coupon code not found');
    }
    if (!coupon.isActive) {
      throw new ApiError(400, 'This coupon is no longer active');
    }
    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      throw new ApiError(400, 'This coupon has expired');
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      throw new ApiError(400, 'This coupon has reached its usage limit');
    }
    if (subtotal < coupon.minOrderAmount) {
      throw new ApiError(
        400,
        `Minimum order amount of ${coupon.minOrderAmount} ৳ required for this coupon`
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percent') {
      discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount !== null && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    discountAmount = Math.min(discountAmount, subtotal);
    return { coupon, discountAmount };
  }

  async listAdminCoupons() {
    return couponRepository.findAll();
  }

  async createCoupon(input: {
    code: string;
    discountType: 'percent' | 'fixed';
    discountValue: number;
    minOrderAmount?: number;
    maxDiscount?: number | null;
    usageLimit?: number | null;
    isActive?: boolean;
    expiresAt?: Date | null;
  }) {
    if (input.discountType === 'percent' && input.discountValue > 100) {
      throw new ApiError(400, 'Percentage discount cannot exceed 100');
    }
    return couponRepository.create({
      code: input.code.trim().toUpperCase(),
      discountType: input.discountType,
      discountValue: input.discountValue,
      minOrderAmount: input.minOrderAmount ?? 0,
      maxDiscount: input.maxDiscount ?? null,
      usageLimit: input.usageLimit ?? null,
      isActive: input.isActive ?? true,
      expiresAt: input.expiresAt ?? null,
    });
  }

  async updateCoupon(
    id: string,
    updates: Partial<{
      code: string;
      discountType: 'percent' | 'fixed';
      discountValue: number;
      minOrderAmount: number;
      maxDiscount: number | null;
      usageLimit: number | null;
      isActive: boolean;
      expiresAt: Date | null;
    }>
  ) {
    if (updates.discountType === 'percent' && (updates.discountValue ?? 0) > 100) {
      throw new ApiError(400, 'Percentage discount cannot exceed 100');
    }
    const updated = await couponRepository.update(id, updates);
    if (!updated) throw new ApiError(404, 'Coupon not found');
    return updated;
  }

  async deleteCoupon(id: string) {
    const deleted = await couponRepository.delete(id);
    if (!deleted) throw new ApiError(404, 'Coupon not found');
    return deleted;
  }
}

export const couponService = new CouponService();
