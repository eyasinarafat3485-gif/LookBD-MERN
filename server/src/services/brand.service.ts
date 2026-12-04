import {
  brandRepository,
  type BrandDocument,
} from '../repositories/brand.repository.js';
import type { ImageAssetDoc } from '../repositories/category.repository.js';
import { deleteCloudinaryImage } from './cloudinary.service.js';
import { ApiError } from '../utils/ApiError.js';
import { slugify } from '../utils/slugify.js';

export class BrandService {
  async listPublicBrands() {
    return brandRepository.findAll(true);
  }

  async listAdminBrands() {
    return brandRepository.findAll(false);
  }

  async getBySlug(slug: string) {
    const brand = await brandRepository.findBySlug(slug, true);
    if (!brand) throw new ApiError(404, 'Brand not found');
    return brand;
  }

  async createBrand(input: {
    name: string;
    slug?: string;
    logo?: ImageAssetDoc | null;
    description?: string | null;
    isActive?: boolean;
  }): Promise<BrandDocument> {
    const resolvedSlug = slugify(input.slug || input.name);
    if (!resolvedSlug) throw new ApiError(400, 'Invalid brand slug');

    return brandRepository.create({
      name: input.name,
      slug: resolvedSlug,
      logo: input.logo ?? null,
      description: input.description ?? null,
      isActive: input.isActive ?? true,
    });
  }

  async updateBrand(
    id: string,
    input: Partial<{
      name: string;
      slug: string;
      logo: ImageAssetDoc | null;
      description: string | null;
      isActive: boolean;
    }>
  ) {
    const existing = await brandRepository.findById(id);
    if (!existing) throw new ApiError(404, 'Brand not found');

    const updates: Partial<BrandDocument> = {};
    if (input.name !== undefined) updates.name = input.name;
    if (input.slug !== undefined) {
      const nextSlug = slugify(input.slug);
      if (!nextSlug) throw new ApiError(400, 'Invalid brand slug');
      updates.slug = nextSlug;
    }
    if (input.logo !== undefined) updates.logo = input.logo;
    if (input.description !== undefined) updates.description = input.description;
    if (input.isActive !== undefined) updates.isActive = input.isActive;

    const updated = await brandRepository.update(id, updates);
    if (!updated) throw new ApiError(404, 'Brand not found');

    if (
      input.logo !== undefined &&
      existing.logo?.publicId &&
      existing.logo.publicId !== input.logo?.publicId
    ) {
      await deleteCloudinaryImage(existing.logo.publicId).catch(() => {});
    }

    return updated;
  }

  async deleteBrand(id: string) {
    const deleted = await brandRepository.delete(id);
    if (!deleted) throw new ApiError(404, 'Brand not found');
    if (deleted.logo?.publicId) {
      await deleteCloudinaryImage(deleted.logo.publicId).catch(() => {});
    }
    return deleted;
  }
}

export const brandService = new BrandService();
