import type { Request, Response } from 'express';
import { wishlistService } from '../services/wishlist.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { assertValidObjectId } from '../utils/validators.js';

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const products = await wishlistService.getWishlistProducts(req.user.id);
  return sendSuccess(res, { products });
});

export const addToWishlist = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const productId = assertValidObjectId(req.params.productId, 'productId').toHexString();
  const products = await wishlistService.addProduct(req.user.id, productId);
  return sendSuccess(res, { products }, 200, 'Added to wishlist');
});

export const removeFromWishlist = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const productId = assertValidObjectId(req.params.productId, 'productId').toHexString();
  const products = await wishlistService.removeProduct(req.user.id, productId);
  return sendSuccess(res, { products }, 200, 'Removed from wishlist');
});
