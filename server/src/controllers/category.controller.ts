import type { Request, Response } from 'express';
import { categoryService } from '../services/category.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  assertNonEmptyString,
  assertNumberRange,
  assertValidObjectId,
} from '../utils/validators.js';

export const getPublicCategories = asyncHandler(async (req: Request, res: Response) => {
  const featured =
    req.query.featured === 'true'
      ? true
      : req.query.featured === 'false'
        ? false
        : undefined;
  const includeCounts = req.query.includeCounts === 'true';

  const categories = await categoryService.listPublicCategories({
    featured,
    includeCounts,
  });
  return sendSuccess(res, categories);
});

export const getCategoryBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = assertNonEmptyString(req.params.slug, 'slug', 1, 120);
  const category = await categoryService.getBySlug(slug);
  return sendSuccess(res, category);
});

export const getAdminCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await categoryService.listAdminCategories();
  return sendSuccess(res, categories);
});

export const createAdminCategory = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const name = assertNonEmptyString(body.name, 'name', 2, 60);
  const slug =
    body.slug !== undefined
      ? assertNonEmptyString(body.slug, 'slug', 1, 100)
      : undefined;
  const description =
    typeof body.description === 'string' ? body.description.trim() : null;
  const sortOrder =
    body.sortOrder !== undefined
      ? assertNumberRange(body.sortOrder, 'sortOrder', 0, 10000, true)
      : 0;

  const created = await categoryService.createCategory({
    name,
    slug,
    description,
    image: (body.image as { url: string; publicId: string } | null) ?? null,
    parentId: typeof body.parentId === 'string' ? body.parentId : null,
    isFeatured: Boolean(body.isFeatured),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    sortOrder,
  });
  return sendSuccess(res, created, 201, 'Category created');
});

export const updateAdminCategory = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'category id').toHexString();
  const body = req.body as Record<string, unknown>;

  const updates: Parameters<typeof categoryService.updateCategory>[1] = {};
  if (body.name !== undefined) {
    updates.name = assertNonEmptyString(body.name, 'name', 2, 60);
  }
  if (body.slug !== undefined) {
    updates.slug = assertNonEmptyString(body.slug, 'slug', 1, 100);
  }
  if (body.description !== undefined) {
    updates.description =
      typeof body.description === 'string' ? body.description.trim() : null;
  }
  if (body.image !== undefined) {
    updates.image = (body.image as { url: string; publicId: string } | null) ?? null;
  }
  if (body.isFeatured !== undefined) updates.isFeatured = Boolean(body.isFeatured);
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);
  if (body.sortOrder !== undefined) {
    updates.sortOrder = assertNumberRange(body.sortOrder, 'sortOrder', 0, 10000, true);
  }

  const updated = await categoryService.updateCategory(id, updates);
  return sendSuccess(res, updated, 200, 'Category updated');
});

export const deleteAdminCategory = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'category id').toHexString();
  await categoryService.deleteCategory(id);
  return sendSuccess(res, { deleted: true }, 200, 'Category deleted');
});
