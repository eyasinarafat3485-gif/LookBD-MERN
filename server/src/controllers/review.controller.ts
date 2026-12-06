// import type { Request, Response } from 'express';
// import { reviewService } from '../services/review.service.js';
// import { asyncHandler } from '../utils/asyncHandler.js';
// import { sendPaginated, sendSuccess } from '../utils/apiResponse.js';
// import {
//   assertEmail,
//   assertNonEmptyString,
//   assertNumberRange,
//   assertValidObjectId,
//   parsePagination,
// } from '../utils/validators.js';

// export const getProductReviews = asyncHandler(async (req: Request, res: Response) => {
//   const productId = assertValidObjectId(
//     req.params.productId,
//     'productId'
//   ).toHexString();
//   const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 10, 50);

//   const { reviews, total } = await reviewService.listReviews(productId, skip, limit);
//   return sendPaginated(res, reviews, {
//     page,
//     limit,
//     total,
//     totalPages: Math.max(1, Math.ceil(total / limit)),
//   });
// });

// export const createProductReview = asyncHandler(async (req: Request, res: Response) => {
//   const productId = assertValidObjectId(
//     req.params.productId,
//     'productId'
//   ).toHexString();
//   const body = req.body as Record<string, unknown>;
//   const rating = assertNumberRange(body.rating, 'rating', 1, 5, true);
//   const comment = assertNonEmptyString(body.comment, 'comment', 3, 1000);

//   const userName = req.user
//     ? req.user.name
//     : assertNonEmptyString(body.name, 'name', 2, 80);
//   const userEmail = req.user
//     ? req.user.email
//     : assertEmail(body.email, 'email');

//   const created = await reviewService.createReview({
//     productId,
//     userId: req.user?.id ?? null,
//     userName,
//     userEmail,
//     rating,
//     comment,
//   });
//   return sendSuccess(res, created, 201, 'Review submitted');
// });


import type { Request, Response } from 'express';
import { reviewService } from '../services/review.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPaginated, sendSuccess } from '../utils/apiResponse.js';
import {
  assertEmail,
  assertNonEmptyString,
  assertNumberRange,
  assertValidObjectId,
  parsePagination,
} from '../utils/validators.js';

export const getAllReviews = asyncHandler(async (req: Request, res: Response) => {
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  const reviews = await reviewService.listAllReviews(limit);
  return sendSuccess(res, reviews);
});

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
  const productId = assertValidObjectId(
    req.params.productId,
    'productId'
  ).toHexString();
  const body = req.body as Record<string, unknown>;
  const rating = assertNumberRange(body.rating, 'rating', 1, 5, true);
  const comment = assertNonEmptyString(body.comment, 'comment', 3, 1000);

  const userName = req.user
    ? req.user.name
    : assertNonEmptyString(body.name, 'name', 2, 80);
  const userEmail = req.user
    ? req.user.email
    : assertEmail(body.email, 'email');

  const created = await reviewService.createReview({
    productId,
    userId: req.user?.id ?? null,
    userName,
    userEmail,
    rating,
    comment,
  });
  return sendSuccess(res, created, 201, 'Review submitted');
});