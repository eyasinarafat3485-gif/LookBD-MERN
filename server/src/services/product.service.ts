// import { ObjectId } from 'mongodb';
// import { brandRepository } from '../repositories/brand.repository.js';
// import { categoryRepository, type ImageAssetDoc } from '../repositories/category.repository.js';
// import {
//   productRepository,
//   type ProductDocument,
//   type ProductVariantDoc,
// } from '../repositories/product.repository.js';
// import { deleteCloudinaryImage } from './cloudinary.service.js';
// import { ApiError } from '../utils/ApiError.js';
// import { slugify } from '../utils/slugify.js';

// export class ProductService {
//   async listProducts(query: {
//     search?: string;
//     categorySlug?: string;
//     brandSlug?: string;
//     featured?: boolean;
//     offer?: boolean;
//     minPrice?: number;
//     maxPrice?: number;
//     sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
//     skip: number;
//     limit: number;
//     activeOnly?: boolean;
//   }) {
//     let categoryId: ObjectId | undefined;
//     if (query.categorySlug) {
//       const cat = await categoryRepository.findBySlug(query.categorySlug, true);
//       if (!cat) {
//         return { products: [], total: 0 };
//       }
//       categoryId = cat._id;
//     }

//     let brandId: ObjectId | undefined;
//     if (query.brandSlug) {
//       const brand = await brandRepository.findBySlug(query.brandSlug, true);
//       if (!brand) {
//         return { products: [], total: 0 };
//       }
//       brandId = brand._id;
//     }

//     return productRepository.findMany({
//       search: query.search,
//       categoryId,
//       brandId,
//       featured: query.featured,
//       offer: query.offer,
//       minPrice: query.minPrice,
//       maxPrice: query.maxPrice,
//       sort: query.sort,
//       skip: query.skip,
//       limit: query.limit,
//       activeOnly: query.activeOnly,
//     });
//   }

//   async getBySlug(slug: string) {
//     const product = await productRepository.findBySlug(slug, true);
//     if (!product) throw new ApiError(404, 'Product not found');

//     const [category, brand] = await Promise.all([
//       categoryRepository.findById(product.categoryId.toHexString()),
//       product.brandId ? brandRepository.findById(product.brandId.toHexString()) : null,
//     ]);

//     return {
//       ...product,
//       category,
//       brand,
//     };
//   }

//   async getRelated(id: string, limit: number) {
//     const product = await productRepository.findById(id);
//     if (!product) throw new ApiError(404, 'Product not found');
//     return productRepository.findRelated(product._id, product.categoryId, limit);
//   }

//   async createProduct(input: {
//     title: string;
//     slug?: string;
//     sku: string;
//     shortDescription: string;
//     description: string;
//     categoryId: string;
//     brandId?: string | null;
//     regularPrice: number;
//     salePrice?: number | null;
//     images: ImageAssetDoc[];
//     variants?: ProductVariantDoc[];
//     stock: number;
//     isFeatured?: boolean;
//     isOffer?: boolean;
//     isActive?: boolean;
//   }): Promise<ProductDocument> {
//     const category = await categoryRepository.findById(input.categoryId);
//     if (!category) throw new ApiError(404, 'Referenced category not found');

//     let brandObjectId: ObjectId | null = null;
//     if (input.brandId) {
//       const brand = await brandRepository.findById(input.brandId);
//       if (!brand) throw new ApiError(404, 'Referenced brand not found');
//       brandObjectId = brand._id;
//     }

//     if (
//       input.salePrice !== undefined &&
//       input.salePrice !== null &&
//       input.salePrice >= input.regularPrice
//     ) {
//       throw new ApiError(400, 'salePrice must be less than regularPrice');
//     }

//     const resolvedSlug = slugify(input.slug || input.title);
//     if (!resolvedSlug) throw new ApiError(400, 'Invalid product slug');

//     return productRepository.create({
//       title: input.title,
//       slug: resolvedSlug,
//       sku: input.sku.trim().toUpperCase(),
//       shortDescription: input.shortDescription,
//       description: input.description,
//       categoryId: category._id,
//       brandId: brandObjectId,
//       regularPrice: input.regularPrice,
//       salePrice: input.salePrice ?? null,
//       images: input.images,
//       variants: input.variants ?? [],
//       stock: input.stock,
//       isFeatured: input.isFeatured ?? false,
//       isOffer: input.isOffer ?? false,
//       isActive: input.isActive ?? true,
//     });
//   }

//   async updateProduct(
//     id: string,
//     input: Partial<{
//       title: string;
//       slug: string;
//       sku: string;
//       shortDescription: string;
//       description: string;
//       categoryId: string;
//       brandId: string | null;
//       regularPrice: number;
//       salePrice: number | null;
//       images: ImageAssetDoc[];
//       variants: ProductVariantDoc[];
//       stock: number;
//       isFeatured: boolean;
//       isOffer: boolean;
//       isActive: boolean;
//     }>
//   ): Promise<ProductDocument> {
//     const existing = await productRepository.findById(id);
//     if (!existing) throw new ApiError(404, 'Product not found');

//     const updates: Partial<ProductDocument> = {};
//     if (input.title !== undefined) updates.title = input.title;
//     if (input.slug !== undefined) {
//       const nextSlug = slugify(input.slug);
//       if (!nextSlug) throw new ApiError(400, 'Invalid product slug');
//       updates.slug = nextSlug;
//     }
//     if (input.sku !== undefined) updates.sku = input.sku.trim().toUpperCase();
//     if (input.shortDescription !== undefined) {
//       updates.shortDescription = input.shortDescription;
//     }
//     if (input.description !== undefined) updates.description = input.description;

//     if (input.categoryId !== undefined) {
//       const cat = await categoryRepository.findById(input.categoryId);
//       if (!cat) throw new ApiError(404, 'Referenced category not found');
//       updates.categoryId = cat._id;
//     }

//     if (input.brandId !== undefined) {
//       if (input.brandId === null || input.brandId === '') {
//         updates.brandId = null;
//       } else {
//         const brand = await brandRepository.findById(input.brandId);
//         if (!brand) throw new ApiError(404, 'Referenced brand not found');
//         updates.brandId = brand._id;
//       }
//     }

//     const nextRegular = input.regularPrice ?? existing.regularPrice;
//     const nextSale =
//       input.salePrice !== undefined ? input.salePrice : existing.salePrice;
//     if (nextSale !== null && nextSale >= nextRegular) {
//       throw new ApiError(400, 'salePrice must be less than regularPrice');
//     }
//     if (input.regularPrice !== undefined) updates.regularPrice = input.regularPrice;
//     if (input.salePrice !== undefined) updates.salePrice = input.salePrice;

//     if (input.images !== undefined) updates.images = input.images;
//     if (input.variants !== undefined) updates.variants = input.variants;
//     if (input.stock !== undefined) updates.stock = input.stock;
//     if (input.isFeatured !== undefined) updates.isFeatured = input.isFeatured;
//     if (input.isOffer !== undefined) updates.isOffer = input.isOffer;
//     if (input.isActive !== undefined) updates.isActive = input.isActive;

//     const updated = await productRepository.update(id, updates);
//     if (!updated) throw new ApiError(404, 'Product not found');

//     // Clean up removed Cloudinary images
//     if (input.images !== undefined) {
//       const keptIds = new Set(input.images.map((i) => i.publicId));
//       const removed = existing.images.filter(
//         (img) => img.publicId && !keptIds.has(img.publicId)
//       );
//       await Promise.allSettled(
//         removed.map((img) => deleteCloudinaryImage(img.publicId))
//       );
//     }

//     return updated;
//   }

//   async deleteProduct(id: string) {
//     const deleted = await productRepository.delete(id);
//     if (!deleted) throw new ApiError(404, 'Product not found');

//     await Promise.allSettled(
//       deleted.images
//         .filter((img) => Boolean(img.publicId))
//         .map((img) => deleteCloudinaryImage(img.publicId))
//     );

//     return deleted;
//   }
// }

// export const productService = new ProductService();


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