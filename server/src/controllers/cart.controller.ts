import type { Request, Response } from 'express';
import { cartService } from '../services/cart.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { assertNumberRange, assertValidObjectId } from '../utils/validators.js';

function sanitizeVariant(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim()) {
      result[k.trim()] = v.trim();
    }
  }
  return Object.keys(result).length > 0 ? result : null;
}

export const getMyCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const cart = await cartService.getUserCart(req.user.id);
  return sendSuccess(res, cart);
});

export const addCartItem = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const body = req.body as Record<string, unknown>;
  const productId = assertValidObjectId(body.productId, 'productId').toHexString();
  const quantity = assertNumberRange(body.quantity ?? 1, 'quantity', 1, 99, true);
  const variant = sanitizeVariant(body.variant);

  const cart = await cartService.addItem(req.user.id, productId, quantity, variant);
  return sendSuccess(res, cart);
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const productId = assertValidObjectId(req.params.productId, 'productId').toHexString();
  const body = req.body as Record<string, unknown>;
  const quantity = assertNumberRange(body.quantity, 'quantity', 1, 99, true);
  const variant = sanitizeVariant(body.variant);

  const cart = await cartService.updateItemQuantity(
    req.user.id,
    productId,
    quantity,
    variant
  );
  return sendSuccess(res, cart);
});

export const removeCartItem = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const productId = assertValidObjectId(req.params.productId, 'productId').toHexString();
  let variant: Record<string, string> | null = null;
  if (typeof req.query.variant === 'string') {
    try {
      variant = sanitizeVariant(JSON.parse(req.query.variant));
    } catch {
      variant = null;
    }
  }

  const cart = await cartService.removeItem(req.user.id, productId, variant);
  return sendSuccess(res, cart);
});

export const mergeCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const body = req.body as Record<string, unknown>;
  if (!Array.isArray(body.items)) {
    throw new ApiError(400, 'items array is required');
  }

  const items = body.items.map((item, idx) => {
    const obj = item as Record<string, unknown>;
    const productId = assertValidObjectId(
      obj?.productId,
      `items[${idx}].productId`
    ).toHexString();
    const quantity = assertNumberRange(
      obj?.quantity ?? 1,
      `items[${idx}].quantity`,
      1,
      99,
      true
    );
    return {
      productId,
      quantity,
      variant: sanitizeVariant(obj?.variant),
    };
  });

  const cart = await cartService.mergeGuestCart(req.user.id, items);
  return sendSuccess(res, cart);
});

export const validateCartItems = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  if (!Array.isArray(body.items)) {
    throw new ApiError(400, 'items array is required');
  }

  const items = body.items.map((item, idx) => {
    const obj = item as Record<string, unknown>;
    const productId = assertValidObjectId(
      obj?.productId,
      `items[${idx}].productId`
    ).toHexString();
    const quantity = assertNumberRange(
      obj?.quantity ?? 1,
      `items[${idx}].quantity`,
      1,
      99,
      true
    );
    return {
      productId,
      quantity,
      variant: sanitizeVariant(obj?.variant),
    };
  });

  const result = await cartService.validateGuestItems(items);
  return sendSuccess(res, result);
});
