import { betterAuth } from 'better-auth';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { jwt } from 'better-auth/plugins';
import { env } from './env.js';
import { getDb } from './db.js';

function createAuth() {
  const db = getDb();

  return betterAuth({
    secret: env.betterAuthSecret,
    baseURL: env.betterAuthUrl,
    trustedOrigins: [env.clientUrl],
    database: mongodbAdapter(db),
    emailAndPassword: {
      enabled: true,
    },
    ...(env.googleClientId && env.googleClientSecret
      ? {
          socialProviders: {
            google: {
              clientId: env.googleClientId,
              clientSecret: env.googleClientSecret,
            },
          },
        }
      : {}),
    user: {
      modelName: 'users',
      additionalFields: {
        role: {
          type: 'string',
          defaultValue: 'user',
          input: false,
        },
        phone: {
          type: 'string',
          required: false,
        },
        defaultAddress: {
          type: 'string',
          required: false,
        },
        isActive: {
          type: 'boolean',
          defaultValue: true,
          input: false,
        },
      },
    },
    plugins: [jwt()],
  });
}

let authInstance: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}
