import type { Request, Response } from 'express';
import { brandService } from '../services/brand.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { assertNonEmptyString, assertValidObjectId } from '../utils/validators.js';

export const getPublicBrands = asyncHandler(async (_req: Request, res: Response) => {
  const brands = await brandService.listPublicBrands();
  return sendSuccess(res, brands);
});

export const getBrandBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = assertNonEmptyString(req.params.slug, 'slug', 1, 120);
  const brand = await brandService.getBySlug(slug);
  return sendSuccess(res, brand);
});

export const getAdminBrands = asyncHandler(async (_req: Request, res: Response) => {
  const brands = await brandService.listAdminBrands();
  return sendSuccess(res, brands);
});

export const createAdminBrand = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const name = assertNonEmptyString(body.name, 'name', 2, 60);
  const slug =
    body.slug !== undefined
      ? assertNonEmptyString(body.slug, 'slug', 1, 100)
      : undefined;
  const description =
    typeof body.description === 'string' ? body.description.trim() : null;

  const created = await brandService.createBrand({
    name,
    slug,
    logo: (body.logo as { url: string; publicId: string } | null) ?? null,
    description,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
  });
  return sendSuccess(res, created, 201, 'Brand created');
});

export const updateAdminBrand = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'brand id').toHexString();
  const body = req.body as Record<string, unknown>;

  const updates: Parameters<typeof brandService.updateBrand>[1] = {};
  if (body.name !== undefined) {
    updates.name = assertNonEmptyString(body.name, 'name', 2, 60);
  }
  if (body.slug !== undefined) {
    updates.slug = assertNonEmptyString(body.slug, 'slug', 1, 100);
  }
  if (body.logo !== undefined) {
    updates.logo = (body.logo as { url: string; publicId: string } | null) ?? null;
  }
  if (body.description !== undefined) {
    updates.description =
      typeof body.description === 'string' ? body.description.trim() : null;
  }
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);

  const updated = await brandService.updateBrand(id, updates);
  return sendSuccess(res, updated, 200, 'Brand updated');
});

export const deleteAdminBrand = asyncHandler(async (req: Request, res: Response) => {
  const id = assertValidObjectId(req.params.id, 'brand id').toHexString();
  await brandService.deleteBrand(id);
  return sendSuccess(res, { deleted: true }, 200, 'Brand deleted');
});
