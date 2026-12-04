import { ObjectId } from 'mongodb';
import {
  categoryRepository,
  type CategoryDocument,
  type ImageAssetDoc,
} from '../repositories/category.repository.js';
import { deleteCloudinaryImage } from './cloudinary.service.js';
import { ApiError } from '../utils/ApiError.js';
import { slugify } from '../utils/slugify.js';

export class CategoryService {
  async listPublicCategories(options: {
    featured?: boolean;
    includeCounts?: boolean;
  }) {
    return categoryRepository.findAll({
      activeOnly: true,
      featured: options.featured,
      includeCounts: options.includeCounts,
    });
  }

  async listAdminCategories() {
    return categoryRepository.findAll({ activeOnly: false, includeCounts: true });
  }

  async getBySlug(slug: string) {
    const cat = await categoryRepository.findBySlug(slug, true);
    if (!cat) throw new ApiError(404, 'Category not found');
    return cat;
  }

  async createCategory(input: {
    name: string;
    slug?: string;
    description?: string | null;
    image?: ImageAssetDoc | null;
    parentId?: string | null;
    isFeatured?: boolean;
    isActive?: boolean;
    sortOrder?: number;
  }): Promise<CategoryDocument> {
    const resolvedSlug = slugify(input.slug || input.name);
    if (!resolvedSlug) throw new ApiError(400, 'Invalid category slug');

    const parentObjectId =
      input.parentId && ObjectId.isValid(input.parentId)
        ? new ObjectId(input.parentId)
        : null;

    return categoryRepository.create({
      name: input.name,
      slug: resolvedSlug,
      description: input.description ?? null,
      image: input.image ?? null,
      parentId: parentObjectId,
      isFeatured: input.isFeatured ?? false,
      isActive: input.isActive ?? true,
      sortOrder: input.sortOrder ?? 0,
    });
  }

  async updateCategory(
    id: string,
    input: Partial<{
      name: string;
      slug: string;
      description: string | null;
      image: ImageAssetDoc | null;
      parentId: string | null;
      isFeatured: boolean;
      isActive: boolean;
      sortOrder: number;
    }>
  ) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw new ApiError(404, 'Category not found');

    const updates: Partial<CategoryDocument> = {};
    if (input.name !== undefined) updates.name = input.name;
    if (input.slug !== undefined) {
      const nextSlug = slugify(input.slug);
      if (!nextSlug) throw new ApiError(400, 'Invalid category slug');
      updates.slug = nextSlug;
    }
    if (input.description !== undefined) updates.description = input.description;
    if (input.image !== undefined) updates.image = input.image;
    if (input.parentId !== undefined) {
      updates.parentId =
        input.parentId && ObjectId.isValid(input.parentId)
          ? new ObjectId(input.parentId)
          : null;
    }
    if (input.isFeatured !== undefined) updates.isFeatured = input.isFeatured;
    if (input.isActive !== undefined) updates.isActive = input.isActive;
    if (input.sortOrder !== undefined) updates.sortOrder = input.sortOrder;

    const updated = await categoryRepository.update(id, updates);
    if (!updated) throw new ApiError(404, 'Category not found');

    if (
      input.image !== undefined &&
      existing.image?.publicId &&
      existing.image.publicId !== input.image?.publicId
    ) {
      await deleteCloudinaryImage(existing.image.publicId).catch(() => {});
    }

    return updated;
  }

  async deleteCategory(id: string) {
    const deleted = await categoryRepository.delete(id);
    if (!deleted) throw new ApiError(404, 'Category not found');
    if (deleted.image?.publicId) {
      await deleteCloudinaryImage(deleted.image.publicId).catch(() => {});
    }
    return deleted;
  }
}

export const categoryService = new CategoryService();
