import { ObjectId } from 'mongodb';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';

export interface OrderTrackingOtpDoc {
  _id: ObjectId;
  orderNumber: string;
  phone: string;
  otpHash: string;
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
}

export class OrderTrackingOtpRepository {
  private get col() {
    return getCollection<OrderTrackingOtpDoc>(COLLECTIONS.ORDER_TRACKING_OTPS);
  }

  async upsertOtp(
    orderNumber: string,
    phone: string,
    otpHash: string,
    expiresAt: Date
  ): Promise<void> {
    const now = new Date();
    await this.col.updateOne(
      { orderNumber, phone },
      {
        $set: { otpHash, attempts: 0, expiresAt, createdAt: now },
        $setOnInsert: { _id: new ObjectId() },
      },
      { upsert: true }
    );
  }

  async findOtp(
    orderNumber: string,
    phone: string
  ): Promise<OrderTrackingOtpDoc | null> {
    return this.col.findOne({ orderNumber, phone });
  }

  async incrementAttempts(id: ObjectId): Promise<void> {
    await this.col.updateOne({ _id: id }, { $inc: { attempts: 1 } });
  }

  async deleteOtp(id: ObjectId): Promise<void> {
    await this.col.deleteOne({ _id: id });
  }
}

export const orderTrackingOtpRepository = new OrderTrackingOtpRepository();
