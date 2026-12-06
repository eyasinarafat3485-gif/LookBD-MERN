// import { ObjectId } from 'mongodb';
// import { productRepository } from '../repositories/product.repository.js';
// import { reviewRepository } from '../repositories/review.repository.js';
// import { ApiError } from '../utils/ApiError.js';

// export class ReviewService {
//   async listReviews(productId: string, skip: number, limit: number) {
//     if (!ObjectId.isValid(productId)) {
//       throw new ApiError(400, 'Invalid productId');
//     }
//     return reviewRepository.findByProduct(new ObjectId(productId), skip, limit);
//   }

//   async createReview(input: {
//     productId: string;
//     userId: string | null;
//     userName: string;
//     userEmail?: string | null;
//     rating: number;
//     comment: string;
//   }) {
//     if (!ObjectId.isValid(input.productId)) {
//       throw new ApiError(400, 'Invalid productId');
//     }
//     const productObjId = new ObjectId(input.productId);
//     const userObjId =
//       input.userId && ObjectId.isValid(input.userId)
//         ? new ObjectId(input.userId)
//         : null;

//     const product = await productRepository.findById(input.productId);
//     if (!product) throw new ApiError(404, 'Product not found');

//     const isVerifiedPurchase = userObjId
//       ? await reviewRepository.hasDeliveredPurchase(userObjId, productObjId)
//       : false;

//     const review = await reviewRepository.create({
//       productId: productObjId,
//       userId: userObjId,
//       userName: input.userName,
//       userEmail: input.userEmail ?? null,
//       rating: input.rating,
//       comment: input.comment,
//       isVerifiedPurchase,
//     });

//     const stats = await reviewRepository.getRatingSummary(productObjId);
//     await productRepository.updateRatingStats(
//       productObjId,
//       stats.averageRating,
//       stats.reviewCount
//     );

//     return review;
//   }
// }

// export const reviewService = new ReviewService();


import { ObjectId } from 'mongodb';
import { productRepository } from '../repositories/product.repository.js';
import { reviewRepository } from '../repositories/review.repository.js';
import { ApiError } from '../utils/ApiError.js';

export class ReviewService {
  async listAllReviews(limit = 12) {
    return reviewRepository.findAll(limit);
  }

  async listReviews(productId: string, skip: number, limit: number) {
    if (!ObjectId.isValid(productId)) {
      throw new ApiError(400, 'Invalid productId');
    }
    return reviewRepository.findByProduct(new ObjectId(productId), skip, limit);
  }

  async createReview(input: {
    productId: string;
    userId: string | null;
    userName: string;
    userEmail?: string | null;
    rating: number;
    comment: string;
  }) {
    if (!ObjectId.isValid(input.productId)) {
      throw new ApiError(400, 'Invalid productId');
    }
    const productObjId = new ObjectId(input.productId);
    const userObjId =
      input.userId && ObjectId.isValid(input.userId)
        ? new ObjectId(input.userId)
        : null;

    const product = await productRepository.findById(input.productId);
    if (!product) throw new ApiError(404, 'Product not found');

    const isVerifiedPurchase = userObjId
      ? await reviewRepository.hasDeliveredPurchase(userObjId, productObjId)
      : false;

    const review = await reviewRepository.create({
      productId: productObjId,
      userId: userObjId,
      userName: input.userName,
      userEmail: input.userEmail ?? null,
      rating: input.rating,
      comment: input.comment,
      isVerifiedPurchase,
    });

    const stats = await reviewRepository.getRatingSummary(productObjId);
    await productRepository.updateRatingStats(
      productObjId,
      stats.averageRating,
      stats.reviewCount
    );

    return review;
  }
}

export const reviewService = new ReviewService();