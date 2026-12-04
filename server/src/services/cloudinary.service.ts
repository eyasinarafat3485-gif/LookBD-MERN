import { UploadApiResponse } from 'cloudinary';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';

export interface UploadedImageResult {
  url: string;
  publicId: string;
}

export async function uploadImageBuffer(
  buffer: Buffer,
  folder = 'lookbd/products'
): Promise<UploadedImageResult> {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(500, 'Cloudinary is not configured on the server');
  }

  return new Promise<UploadedImageResult>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result: UploadApiResponse | undefined) => {
        if (error || !result) {
          return reject(
            new ApiError(502, error?.message || 'Cloudinary upload failed')
          );
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  if (!isCloudinaryConfigured() || !publicId) {
    return;
  }
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
