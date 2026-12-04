import type { Request, Response } from 'express';
import { uploadImageBuffer } from '../services/cloudinary.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const uploadAdminImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file?.buffer) {
    throw new ApiError(400, 'Image file is required');
  }
  const folder =
    typeof req.body?.folder === 'string' && req.body.folder.startsWith('lookbd/')
      ? req.body.folder
      : 'lookbd/products';

  const result = await uploadImageBuffer(req.file.buffer, folder);
  return sendSuccess(res, result, 201, 'Image uploaded');
});
