import { getDb } from '../config/db.js';

export class HealthRepository {
  async pingDatabase(): Promise<boolean> {
    const res = await getDb().command({ ping: 1 });
    return res.ok === 1;
  }
}

export const healthRepository = new HealthRepository();
