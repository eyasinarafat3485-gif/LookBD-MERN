import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import type { OrderDocument } from './order.repository.js';
import type { ProductDocument } from './product.repository.js';

export class AdminRepository {
  async getDashboardStats() {
    const ordersCol = getCollection<OrderDocument>(COLLECTIONS.ORDERS);
    const productsCol = getCollection<ProductDocument>(COLLECTIONS.PRODUCTS);
    const usersCol = getCollection(COLLECTIONS.USERS);

    const [
      totalOrders,
      revenueAgg,
      statusBreakdownAgg,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      ordersCol.countDocuments(),
      ordersCol
        .aggregate<{ _id: null; revenue: number }>([
          { $match: { status: { $ne: 'cancelled' } } },
          { $group: { _id: null, revenue: { $sum: '$totalAmount' } } },
        ])
        .toArray(),
      ordersCol
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .toArray(),
      usersCol.countDocuments({ role: { $ne: 'admin' } }),
      productsCol.countDocuments(),
      productsCol
        .find({ stock: { $lte: 5 } })
        .sort({ stock: 1 })
        .limit(10)
        .project({ _id: 1, title: 1, sku: 1, stock: 1, regularPrice: 1, isActive: 1 })
        .toArray(),
      ordersCol.find().sort({ createdAt: -1 }).limit(6).toArray(),
    ]);

    return {
      totalOrders,
      totalRevenue: revenueAgg[0]?.revenue ?? 0,
      totalCustomers,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      statusBreakdown: statusBreakdownAgg.reduce<Record<string, number>>((acc, cur) => {
        acc[cur._id] = cur.count;
        return acc;
      }, {}),
      recentOrders,
    };
  }
}

export const adminRepository = new AdminRepository();
