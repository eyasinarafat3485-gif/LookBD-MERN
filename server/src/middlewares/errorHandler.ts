import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { MongoServerError } from 'mongodb';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  if (err instanceof multer.MulterError) {
    const statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(statusCode).json({
      success: false,
      message:
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Uploaded image exceeds the 5MB size limit'
          : err.message,
    });
  }

  if (err instanceof MongoServerError && err.code === 11000) {
    const duplicateFields = err.keyPattern ? Object.keys(err.keyPattern) : [];
    const fieldLabel = duplicateFields.length ? duplicateFields.join(', ') : 'resource';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldLabel}`,
    });
  }

  const message =
    err instanceof Error ? err.message : 'Internal server error';

  if (env.nodeEnv !== 'production') {
    console.error('[Unhandled Error]', err);
  }

  return res.status(500).json({
    success: false,
    message: env.nodeEnv === 'production' ? 'Internal server error' : message,
  });
}
