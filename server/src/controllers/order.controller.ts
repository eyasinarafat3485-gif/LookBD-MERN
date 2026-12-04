import type { Request, Response } from 'express';
import { orderService } from '../services/order.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPaginated, sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import {
  assertBdPhone,
  assertEmail,
  assertEnum,
  assertNonEmptyString,
  assertNumberRange,
  assertValidObjectId,
  parsePagination,
} from '../utils/validators.js';

const DELIVERY_ZONES = ['inside_dhaka', 'outside_dhaka'] as const;
const PAYMENT_METHODS = ['cod', 'bkash', 'nagad', 'sslcommerz'] as const;
const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const;
const PAYMENT_STATUSES = [
  'unpaid',
  'pending',
  'paid',
  'failed',
  'refunded',
] as const;

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const customerRaw = body.customer as Record<string, unknown> | undefined;
  if (!customerRaw || typeof customerRaw !== 'object') {
    throw new ApiError(400, 'customer details are required');
  }

  const name = assertNonEmptyString(customerRaw.name, 'customer.name', 2, 80);
  const phone = assertBdPhone(customerRaw.phone, 'customer.phone');
  const email =
    customerRaw.email !== undefined &&
    customerRaw.email !== null &&
    customerRaw.email !== ''
      ? assertEmail(customerRaw.email, 'customer.email')
      : null;
  const address = assertNonEmptyString(
    customerRaw.address,
    'customer.address',
    8,
    300
  );

  const deliveryZone = assertEnum(body.deliveryZone, DELIVERY_ZONES, 'deliveryZone');
  const paymentMethod = assertEnum(
    body.paymentMethod,
    PAYMENT_METHODS,
    'paymentMethod'
  );
  const couponCode =
    typeof body.couponCode === 'string' && body.couponCode.trim()
      ? body.couponCode.trim().toUpperCase()
      : null;

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item');
  }

  const items = body.items.map((raw, idx) => {
    const obj = raw as Record<string, unknown>;
    const productId = assertValidObjectId(
      obj?.productId,
      `items[${idx}].productId`
    ).toHexString();
    const quantity = assertNumberRange(
      obj?.quantity,
      `items[${idx}].quantity`,
      1,
      99,
      true
    );
    const variant =
      obj?.variant && typeof obj.variant === 'object' && !Array.isArray(obj.variant)
        ? (obj.variant as Record<string, string>)
        : null;
    return { productId, quantity, variant };
  });

  const userId = req.user?.id ?? null;
  const order = await orderService.createOrder(userId, {
    customer: { name, phone, email, address },
    deliveryZone,
    paymentMethod,
    couponCode,
    items,
  });

  return sendSuccess(res, order, 201, 'Order placed successfully');
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 10, 50);
  const status =
    req.query.status !== undefined
      ? assertEnum(req.query.status, ORDER_STATUSES, 'status')
      : undefined;

  const { orders, total } = await orderService.getMyOrders(
    req.user.id,
    skip,
    limit,
    status
  );

  return sendPaginated(res, orders, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getOrderByNumber = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const orderNumber = assertNonEmptyString(
    req.params.orderNumber,
    'orderNumber',
    4,
    40
  );
  const order = await orderService.getOrderByNumber(
    orderNumber,
    req.user.id,
    req.user.role
  );
  return sendSuccess(res, order);
});

export const requestTrackingOtp = asyncHandler(
  async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const orderNumber = assertNonEmptyString(
      body.orderNumber,
      'orderNumber',
      4,
      40
    );
    const phone = assertBdPhone(body.phone, 'phone');

    const result = await orderService.requestTrackingOtp(orderNumber, phone);
    return sendSuccess(res, result, 200, result.message);
  }
);

export const verifyTrackingOtp = asyncHandler(
  async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const orderNumber = assertNonEmptyString(
      body.orderNumber,
      'orderNumber',
      4,
      40
    );
    const phone = assertBdPhone(body.phone, 'phone');
    const otp = assertNonEmptyString(body.otp, 'otp', 6, 6);

    const trackingInfo = await orderService.verifyTrackingOtp(
      orderNumber,
      phone,
      otp
    );
    return sendSuccess(res, trackingInfo);
  }
);

export const getAdminOrders = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 20, 100);
  const status =
    req.query.status !== undefined
      ? assertEnum(req.query.status, ORDER_STATUSES, 'status')
      : undefined;
  const isGuestOrder =
    req.query.isGuestOrder === 'true'
      ? true
      : req.query.isGuestOrder === 'false'
        ? false
        : undefined;

  const { orders, total } = await orderService.listAdminOrders({
    status,
    isGuestOrder,
    skip,
    limit,
  });

  return sendPaginated(res, orders, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const updateAdminOrderStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = assertValidObjectId(req.params.id, 'order id').toHexString();
    const body = req.body as Record<string, unknown>;
    const status = assertEnum(body.status, ORDER_STATUSES, 'status');
    const paymentStatus =
      body.paymentStatus !== undefined
        ? assertEnum(body.paymentStatus, PAYMENT_STATUSES, 'paymentStatus')
        : undefined;
    const note =
      typeof body.note === 'string' && body.note.trim()
        ? body.note.trim().slice(0, 200)
        : undefined;

    const updated = await orderService.updateAdminOrderStatus(
      id,
      status,
      paymentStatus,
      note
    );
    return sendSuccess(res, updated, 200, 'Order status updated');
  }
);
