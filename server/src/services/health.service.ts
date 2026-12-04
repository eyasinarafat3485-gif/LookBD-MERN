import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { healthRepository } from '../repositories/health.repository.js';

export interface SystemHealthStatus {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  cloudinary: 'configured' | 'not_configured';
  timestamp: string;
}

export class HealthService {
  async getStatus(): Promise<SystemHealthStatus> {
    const dbOk = await healthRepository.pingDatabase().catch(() => false);
    const cloudinaryOk = isCloudinaryConfigured();

    return {
      status: dbOk ? 'ok' : 'degraded',
      database: dbOk ? 'connected' : 'disconnected',
      cloudinary: cloudinaryOk ? 'configured' : 'not_configured',
      timestamp: new Date().toISOString(),
    };
  }
}

export const healthService = new HealthService();
