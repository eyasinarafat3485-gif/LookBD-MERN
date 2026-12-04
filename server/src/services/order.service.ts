import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { cartRepository } from '../repositories/cart.repository.js';
import { couponRepository } from '../repositories/coupon.repository.js';
import {
  orderRepository,
  type OrderDocument,
  type OrderItemSnapshotDoc,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from '../repositories/order.repository.js';
import { orderTrackingOtpRepository } from '../repositories/orderTrackingOtp.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { env } from '../config/env.js';
import { couponService } from './coupon.service.js';
import { ApiError } from '../utils/ApiError.js';
import type { UserRole } from '../types/express.js';

export type DeliveryZone = 'inside_dhaka' | 'outside_dhaka';

const DELIVERY_CHARGES: Record<DeliveryZone, number> = {
  inside_dhaka: 60,
  outside_dhaka: 120,
};

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomInt(1000, 9999);
  return `LBD-${datePart}-${randPart}`;
}

function hashOtp(orderNumber: string, phone: string, otp: string): string {
  const secret = env.otpHmacSecret || env.betterAuthSecret || 'lookbd-otp-dev';
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderNumber}:${phone}:${otp}`)
    .digest('hex');
}

function maskPhone(phone: string): string {
  if (phone.length < 7) return '****';
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

export class OrderService {
  async createOrder(
    userId: string | null,
    input: {
      customer: {
        name: string;
        phone: string;
        email?: string | null;
        address: string;
      };
      deliveryZone: DeliveryZone;
      paymentMethod: PaymentMethod;
      couponCode?: string | null;
      items: Array<{
        productId: string;
        quantity: number;
        variant?: Record<string, string> | null;
      }>;
    }
  ): Promise<OrderDocument> {
    if (!input.items || input.items.length === 0) {
      throw new ApiError(400, 'Order must contain at least one item');
    }

    const decremented: Array<{ productId: ObjectId; quantity: number }> = [];
    const orderItems: OrderItemSnapshotDoc[] = [];
    let subtotal = 0;

    try {
      for (const reqItem of input.items) {
        const product = await productRepository.findById(reqItem.productId);
        if (!product || !product.isActive) {
          throw new ApiError(404, `Product ${reqItem.productId} not found`);
        }

        const updatedProduct = await orderRepository.decrementProductStock(
          product._id,
          reqItem.quantity
        );
        if (!updatedProduct) {
          throw new ApiError(
            409,
            `Insufficient stock for "${product.title}" (available: ${product.stock})`
          );
        }

        decremented.push({ productId: product._id, quantity: reqItem.quantity });

        const unitPrice =
          typeof product.salePrice === 'number' &&
          product.salePrice >= 0 &&
          product.salePrice < product.regularPrice
            ? product.salePrice
            : product.regularPrice;

        const lineTotal = unitPrice * reqItem.quantity;
        const primaryImage =
          product.images.find((i) => i.isPrimary)?.url ||
          product.images[0]?.url ||
          '';

        orderItems.push({
          productId: product._id,
          title: product.title,
          slug: product.slug,
          sku: product.sku,
          image: primaryImage,
          variant: reqItem.variant ?? null,
          unitPrice,
          quantity: reqItem.quantity,
          lineTotal,
        });

        subtotal += lineTotal;
      }

      let discount = 0;
      let appliedCouponCode: string | null = null;
      if (input.couponCode && input.couponCode.trim()) {
        const { coupon, discountAmount } = await couponService.validateAndCalculate(
          input.couponCode.trim(),
          subtotal
        );
        discount = discountAmount;
        appliedCouponCode = coupon.code;
        await couponRepository.incrementUsage(coupon._id);
      }

      const deliveryCharge = DELIVERY_CHARGES[input.deliveryZone];
      const totalAmount = Math.max(0, subtotal + deliveryCharge - discount);
      const userObjId = userId && ObjectId.isValid(userId) ? new ObjectId(userId) : null;

      const order = await orderRepository.create({
        orderNumber: generateOrderNumber(),
        customer: {
          userId: userObjId,
          name: input.customer.name,
          phone: input.customer.phone,
          email: input.customer.email ?? null,
          address: input.customer.address,
        },
        isGuestOrder: userObjId === null,
        items: orderItems,
        subtotal,
        deliveryCharge,
        discount,
        couponCode: appliedCouponCode,
        totalAmount,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cod' ? 'unpaid' : 'pending',
        status: 'pending',
        statusHistory: [{ status: 'pending', changedAt: new Date() }],
      });

      if (userObjId) {
        await cartRepository.clearCart(userObjId);
      }

      return order;
    } catch (err) {
      // Compensating rollback for any already-decremented stock
      await Promise.allSettled(
        decremented.map((d) =>
          orderRepository.incrementProductStock(d.productId, d.quantity)
        )
      );
      throw err;
    }
  }

  async getMyOrders(
    userId: string,
    skip: number,
    limit: number,
    status?: OrderStatus
  ) {
    if (!ObjectId.isValid(userId)) {
      throw new ApiError(400, 'Invalid user id');
    }
    return orderRepository.findByUserId(new ObjectId(userId), skip, limit, status);
  }

  async getOrderByNumber(
    orderNumber: string,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<OrderDocument> {
    const order = await orderRepository.findByOrderNumber(orderNumber);
    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    const isOwner =
      order.customer.userId !== null &&
      order.customer.userId.toHexString() === requesterId;

    if (!isOwner && requesterRole !== 'admin') {
      throw new ApiError(403, 'You are not authorized to view this order');
    }

    return order;
  }

  async requestTrackingOtp(orderNumber: string, normalizedPhone: string) {
    const upperOrderNumber = orderNumber.trim().toUpperCase();
    const order = await orderRepository.findByOrderNumberAndPhone(
      upperOrderNumber,
      normalizedPhone
    );

    // Anti-enumeration: always return neutral message when order/phone don't match
    if (!order) {
      return {
        message: 'If the order and phone match, a verification OTP has been sent.',
      };
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = hashOtp(upperOrderNumber, normalizedPhone, otp);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await orderTrackingOtpRepository.upsertOtp(
      upperOrderNumber,
      normalizedPhone,
      otpHash,
      expiresAt
    );

    if (env.nodeEnv !== 'production') {
      console.log(
        `[DEV Tracking OTP] Order=${upperOrderNumber} Phone=${normalizedPhone} OTP=${otp}`
      );
    }

    return {
      message: 'If the order and phone match, a verification OTP has been sent.',
    };
  }

  async verifyTrackingOtp(
    orderNumber: string,
    normalizedPhone: string,
    otp: string
  ) {
    const upperOrderNumber = orderNumber.trim().toUpperCase();
    const record = await orderTrackingOtpRepository.findOtp(
      upperOrderNumber,
      normalizedPhone
    );

    if (!record || record.expiresAt.getTime() < Date.now()) {
      throw new ApiError(400, 'Invalid or expired OTP');
    }

    if (record.attempts >= 5) {
      throw new ApiError(429, 'Maximum OTP verification attempts exceeded');
    }

    const expectedHash = hashOtp(upperOrderNumber, normalizedPhone, otp.trim());
    const valid =
      expectedHash.length === record.otpHash.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedHash, 'hex'),
        Buffer.from(record.otpHash, 'hex')
      );

    if (!valid) {
      await orderTrackingOtpRepository.incrementAttempts(record._id);
      throw new ApiError(400, 'Invalid OTP');
    }

    await orderTrackingOtpRepository.deleteOtp(record._id);

    const order = await orderRepository.findByOrderNumberAndPhone(
      upperOrderNumber,
      normalizedPhone
    );
    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    return {
      orderNumber: order.orderNumber,
      status: order.status,
      statusHistory: order.statusHistory,
      items: order.items,
      subtotal: order.subtotal,
      deliveryCharge: order.deliveryCharge,
      discount: order.discount,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      maskedPhone: maskPhone(order.customer.phone),
      createdAt: order.createdAt,
    };
  }

  async listAdminOrders(options: {
    status?: OrderStatus;
    isGuestOrder?: boolean;
    skip: number;
    limit: number;
  }) {
    return orderRepository.findAllAdmin(options);
  }

  async updateAdminOrderStatus(
    id: string,
    status: OrderStatus,
    paymentStatus?: PaymentStatus,
    note?: string
  ): Promise<OrderDocument> {
    const existing = await orderRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Order not found');
    }

    const updated = await orderRepository.updateStatus(
      id,
      status,
      paymentStatus,
      note
    );
    if (!updated) {
      throw new ApiError(404, 'Order not found');
    }

    // Restore stock when transitioning into cancelled from a non-cancelled state
    if (status === 'cancelled' && existing.status !== 'cancelled') {
      await Promise.allSettled(
        existing.items.map((item) =>
          orderRepository.incrementProductStock(item.productId, item.quantity)
        )
      );
    }

    return updated;
  }
}

export const orderService = new OrderService();
