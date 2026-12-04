import { adminRepository } from '../repositories/admin.repository.js';

export class AdminService {
  async getDashboardStats() {
    return adminRepository.getDashboardStats();
  }
}

export const adminService = new AdminService();
