import type { Request, Response } from 'express';
import { reviewService } from '../services/review.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPaginated, sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import {
  assertNonEmptyString,
  assertNumberRange,
  assertValidObjectId,
  parsePagination,
} from '../utils/validators.js';

export const getProductReviews = asyncHandler(async (req: Request, res: Response) => {
  const productId = assertValidObjectId(
    req.params.productId,
    'productId'
  ).toHexString();
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 10, 50);

  const { reviews, total } = await reviewService.listReviews(productId, skip, limit);
  return sendPaginated(res, reviews, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const createProductReview = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const productId = assertValidObjectId(
    req.params.productId,
    'productId'
  ).toHexString();
  const body = req.body as Record<string, unknown>;
  const rating = assertNumberRange(body.rating, 'rating', 1, 5, true);
  const comment = assertNonEmptyString(body.comment, 'comment', 3, 1000);

  const created = await reviewService.createReview({
    productId,
    userId: req.user.id,
    userName: req.user.name,
    rating,
    comment,
  });
  return sendSuccess(res, created, 201, 'Review submitted');
});
