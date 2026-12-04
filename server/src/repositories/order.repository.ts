import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import type { ProductDocument } from './product.repository.js';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'sslcommerz';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItemSnapshotDoc {
  productId: ObjectId;
  title: string;
  slug: string;
  sku: string;
  image: string;
  variant: Record<string, string> | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDocument {
  _id: ObjectId;
  orderNumber: string;
  customer: {
    userId: ObjectId | null;
    name: string;
    phone: string;
    email: string | null;
    address: string;
  };
  isGuestOrder: boolean;
  items: OrderItemSnapshotDoc[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  couponCode: string | null;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  statusHistory: Array<{ status: OrderStatus; note?: string; changedAt: Date }>;
  createdAt: Date;
  updatedAt: Date;
}

export class OrderRepository {
  private get col() {
    return getCollection<OrderDocument>(COLLECTIONS.ORDERS);
  }

  private get productsCol() {
    return getCollection<ProductDocument>(COLLECTIONS.PRODUCTS);
  }

  async decrementProductStock(
    productId: ObjectId,
    quantity: number
  ): Promise<ProductDocument | null> {
    return this.productsCol.findOneAndUpdate(
      { _id: productId, isActive: true, stock: { $gte: quantity } },
      { $inc: { stock: -quantity }, $set: { updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }

  async incrementProductStock(
    productId: ObjectId,
    quantity: number
  ): Promise<void> {
    await this.productsCol.updateOne(
      { _id: productId },
      { $inc: { stock: quantity }, $set: { updatedAt: new Date() } }
    );
  }

  async create(
    doc: Omit<OrderDocument, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<OrderDocument> {
    const now = new Date();
    const fullDoc: OrderDocument = {
      _id: new ObjectId(),
      ...doc,
      createdAt: now,
      updatedAt: now,
    };
    await this.col.insertOne(fullDoc);
    return fullDoc;
  }

  async findByUserId(
    userId: ObjectId,
    skip: number,
    limit: number,
    status?: OrderStatus
  ): Promise<{ orders: OrderDocument[]; total: number }> {
    const filter: Record<string, unknown> = { 'customer.userId': userId };
    if (status) filter.status = status;

    const [orders, total] = await Promise.all([
      this.col.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      this.col.countDocuments(filter),
    ]);
    return { orders, total };
  }

  async findById(id: string): Promise<OrderDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    return this.col.findOne({ _id: new ObjectId(id) });
  }

  async findByOrderNumber(orderNumber: string): Promise<OrderDocument | null> {
    return this.col.findOne({ orderNumber: orderNumber.trim().toUpperCase() });
  }

  async findByOrderNumberAndPhone(
    orderNumber: string,
    phone: string
  ): Promise<OrderDocument | null> {
    return this.col.findOne({
      orderNumber: orderNumber.trim().toUpperCase(),
      'customer.phone': phone,
    });
  }

  async findAllAdmin(options: {
    status?: OrderStatus;
    isGuestOrder?: boolean;
    skip: number;
    limit: number;
  }): Promise<{ orders: OrderDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (options.status) filter.status = options.status;
    if (options.isGuestOrder !== undefined) filter.isGuestOrder = options.isGuestOrder;

    const [orders, total] = await Promise.all([
      this.col
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(options.skip)
        .limit(options.limit)
        .toArray(),
      this.col.countDocuments(filter),
    ]);
    return { orders, total };
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    paymentStatus?: PaymentStatus,
    note?: string
  ): Promise<OrderDocument | null> {
    if (!ObjectId.isValid(id)) return null;
    const now = new Date();
    const setFields: Record<string, unknown> = { status, updatedAt: now };
    if (paymentStatus) setFields.paymentStatus = paymentStatus;

    return this.col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: setFields,
        $push: {
          statusHistory: { status, ...(note ? { note } : {}), changedAt: now },
        },
      },
      { returnDocument: 'after' }
    );
  }
}

export const orderRepository = new OrderRepository();
