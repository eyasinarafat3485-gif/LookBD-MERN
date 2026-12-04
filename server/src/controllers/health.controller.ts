import type { Request, Response } from 'express';
import { healthService } from '../services/health.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getHealthStatus = asyncHandler(async (_req: Request, res: Response) => {
  const status = await healthService.getStatus();
  const statusCode = status.status === 'ok' ? 200 : 503;
  return sendSuccess(res, status, statusCode);
});
