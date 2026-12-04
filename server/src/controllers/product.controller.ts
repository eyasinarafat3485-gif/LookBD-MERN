import type { Request, Response } from 'express';
import { productService } from '../services/product.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPaginated, sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import {
  assertEnum,
  assertNonEmptyString,
  assertNumberRange,
  assertValidObjectId,
  parsePagination,
} from '../utils/validators.js';
import type { ImageAssetDoc } from '../repositories/category.repository.js';
import type { ProductVariantDoc } from '../repositories/product.repository.js';

const SORT_OPTIONS = ['newest', 'price_asc', 'price_desc', 'rating'] as const;

function validateImagesArray(raw: unknown): ImageAssetDoc[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ApiError(400, 'At least one product image is required');
  }
  return raw.map((item, idx) => {
    const obj = item as Record<string, unknown>;
    const url = assertNonEmptyString(obj?.url, `images[${idx}].url`, 5, 500);
    const publicId =
      typeof obj?.publicId === 'string' ? obj.publicId.trim() : '';
    return {
      url,
      publicId,
      isPrimary: idx === 0 ? true : Boolean(obj?.isPrimary),
    };
  });
}

function validateVariantsArray(raw: unknown): ProductVariantDoc[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    throw new ApiError(400, 'variants must be an array');
  }
  return raw.map((v, idx) => {
    const obj = v as Record<string, unknown>;
    const name = assertNonEmptyString(obj?.name, `variants[${idx}].name`, 1, 40);
    if (!Array.isArray(obj?.options) || obj.options.length === 0) {
      throw new ApiError(400, `variants[${idx}].options must be a non-empty array`);
    }
    const options = obj.options.map((o, oIdx) =>
      assertNonEmptyString(o, `variants[${idx}].options[${oIdx}]`, 1, 60)
    );
    return { name, options };
  });
}

export const getPublicProducts = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);
  const search =
    typeof req.query.search === 'string' && req.query.search.trim()
      ? req.query.search.trim()
      : undefined;
  const categorySlug =
    typeof req.query.category === 'string' && req.query.category.trim()
      ? req.query.category.trim()
      : undefined;
  const brandSlug =
    typeof req.query.brand === 'string' && req.query.brand.trim()
      ? req.query.brand.trim()
      : undefined;
  const featured = req.query.featured === 'true' ? true : undefined;
  const offer = req.query.offer === 'true' ? true : undefined;
  const minPrice =
    req.query.minPrice !== undefined
      ? assertNumberRange(req.query.minPrice, 'minPrice', 0)
      : undefined;
  const maxPrice =
    req.query.maxPrice !== undefined
      ? assertNumberRange(req.query.maxPrice, 'maxPrice', 0)
      : undefined;
  const sort =
    req.query.sort !== undefined
      ? assertEnum(req.query.sort, SORT_OPTIONS, 'sort')
      : 'newest';

  const { products, total } = await productService.listProducts({
    search,
    categorySlug,
    brandSlug,
    featured,
    offer,
    minPrice,
    maxPrice,
    sort,
    skip,
    limit,
    activeOnly: true,
  });

  return sendPaginated(res, products, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = assertNonEmptyString(req.params.slug, 'slug', 1, 160);
  const product = await productService.getBySlug(slug);
  return sendSuccess(res, product);
});

export const getRelatedProducts = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'product id').toHexString();
  const limit =
    req.query.limit !== undefined
      ? assertNumberRange(req.query.limit, 'limit', 1, 12, true)
      : 4;
  const related = await productService.getRelated(id, limit);
  return sendSuccess(res, related);
});

export const getAdminProducts = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 20, 100);
  const search =
    typeof req.query.search === 'string' && req.query.search.trim()
      ? req.query.search.trim()
      : undefined;

  const { products, total } = await productService.listProducts({
    search,
    skip,
    limit,
    activeOnly: false,
  });

  return sendPaginated(res, products, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const createAdminProduct = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const title = assertNonEmptyString(body.title, 'title', 3, 140);
  const sku = assertNonEmptyString(body.sku, 'sku', 2, 60);
  const shortDescription = assertNonEmptyString(
    body.shortDescription,
    'shortDescription',
    3,
    300
  );
  const description = assertNonEmptyString(body.description, 'description', 3, 10000);
  const categoryId = assertValidObjectId(
    String(body.categoryId || ''),
    'categoryId'
  ).toHexString();
  const brandId =
    body.brandId && typeof body.brandId === 'string'
      ? assertValidObjectId(body.brandId, 'brandId').toHexString()
      : null;
  const regularPrice = assertNumberRange(body.regularPrice, 'regularPrice', 1);
  const salePrice =
    body.salePrice !== undefined && body.salePrice !== null && body.salePrice !== ''
      ? assertNumberRange(body.salePrice, 'salePrice', 0)
      : null;
  const stock = assertNumberRange(body.stock, 'stock', 0, 1000000, true);
  const images = validateImagesArray(body.images);
  const variants = validateVariantsArray(body.variants);

  const created = await productService.createProduct({
    title,
    slug: typeof body.slug === 'string' ? body.slug : undefined,
    sku,
    shortDescription,
    description,
    categoryId,
    brandId,
    regularPrice,
    salePrice,
    images,
    variants,
    stock,
    isFeatured: Boolean(body.isFeatured),
    isOffer: Boolean(body.isOffer),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
  });

  return sendSuccess(res, created, 201, 'Product created');
});

export const updateAdminProduct = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'product id').toHexString();
  const body = req.body as Record<string, unknown>;

  const updates: Parameters<typeof productService.updateProduct>[1] = {};
  if (body.title !== undefined) {
    updates.title = assertNonEmptyString(body.title, 'title', 3, 140);
  }
  if (body.slug !== undefined) {
    updates.slug = assertNonEmptyString(body.slug, 'slug', 1, 160);
  }
  if (body.sku !== undefined) {
    updates.sku = assertNonEmptyString(body.sku, 'sku', 2, 60);
  }
  if (body.shortDescription !== undefined) {
    updates.shortDescription = assertNonEmptyString(
      body.shortDescription,
      'shortDescription',
      3,
      300
    );
  }
  if (body.description !== undefined) {
    updates.description = assertNonEmptyString(
      body.description,
      'description',
      3,
      10000
    );
  }
  if (body.categoryId !== undefined) {
    updates.categoryId = assertValidObjectId(
      String(body.categoryId),
      'categoryId'
    ).toHexString();
  }
  if (body.brandId !== undefined) {
    updates.brandId =
      body.brandId === null || body.brandId === ''
        ? null
        : assertValidObjectId(String(body.brandId), 'brandId').toHexString();
  }
  if (body.regularPrice !== undefined) {
    updates.regularPrice = assertNumberRange(body.regularPrice, 'regularPrice', 1);
  }
  if (body.salePrice !== undefined) {
    updates.salePrice =
      body.salePrice === null || body.salePrice === ''
        ? null
        : assertNumberRange(body.salePrice, 'salePrice', 0);
  }
  if (body.stock !== undefined) {
    updates.stock = assertNumberRange(body.stock, 'stock', 0, 1000000, true);
  }
  if (body.images !== undefined) updates.images = validateImagesArray(body.images);
  if (body.variants !== undefined) {
    updates.variants = validateVariantsArray(body.variants);
  }
  if (body.isFeatured !== undefined) updates.isFeatured = Boolean(body.isFeatured);
  if (body.isOffer !== undefined) updates.isOffer = Boolean(body.isOffer);
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);

  const updated = await productService.updateProduct(id, updates);
  return sendSuccess(res, updated, 200, 'Product updated');
});

export const deleteAdminProduct = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'product id').toHexString();
  await productService.deleteProduct(id);
  return sendSuccess(res, { deleted: true }, 200, 'Product deleted');
});
