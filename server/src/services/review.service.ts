import { ObjectId } from 'mongodb';
import { productRepository } from '../repositories/product.repository.js';
import { reviewRepository } from '../repositories/review.repository.js';
import { ApiError } from '../utils/ApiError.js';

export class ReviewService {
  async listReviews(productId: string, skip: number, limit: number) {
    if (!ObjectId.isValid(productId)) {
      throw new ApiError(400, 'Invalid productId');
    }
    return reviewRepository.findByProduct(new ObjectId(productId), skip, limit);
  }

  async createReview(input: {
    productId: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
  }) {
    if (!ObjectId.isValid(input.productId) || !ObjectId.isValid(input.userId)) {
      throw new ApiError(400, 'Invalid identifier');
    }
    const productObjId = new ObjectId(input.productId);
    const userObjId = new ObjectId(input.userId);

    const product = await productRepository.findById(input.productId);
    if (!product) throw new ApiError(404, 'Product not found');

    const isVerifiedPurchase = await reviewRepository.hasDeliveredPurchase(
      userObjId,
      productObjId
    );

    const review = await reviewRepository.create({
      productId: productObjId,
      userId: userObjId,
      userName: input.userName,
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
