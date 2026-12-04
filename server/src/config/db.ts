import { Collection, Db, Document, MongoClient } from 'mongodb';
import { env } from './env.js';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (client && db) {
    return { client, db };
  }

  client = new MongoClient(env.databaseUrl);
  await client.connect();
  db = client.db(env.databaseName);

  await db.command({ ping: 1 });
  return { client, db };
}

export function getDb(): Db {
  if (!db) {
    throw new Error('Database has not been initialized. Call connectDatabase() first.');
  }
  return db;
}

export function getMongoClient(): MongoClient {
  if (!client) {
    throw new Error('MongoClient has not been initialized. Call connectDatabase() first.');
  }
  return client;
}

export function getCollection<T extends Document>(name: string): Collection<T> {
  return getDb().collection<T>(name);
}
