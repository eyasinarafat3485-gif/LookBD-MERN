import type { NextFunction, Request, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { ObjectId } from 'mongodb';
import { getAuth } from '../config/auth.js';
import { getCollection } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import type { AuthenticatedUser, UserRole } from '../types/express.js';

interface DbUserDoc {
  _id: ObjectId;
  email: string;
  name: string;
  role?: string;
  phone?: string | null;
  defaultAddress?: string | null;
  isActive?: boolean;
}

let jwksClient: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJwksClient() {
  if (!jwksClient) {
    jwksClient = createRemoteJWKSet(new URL(`${env.betterAuthUrl}/api/auth/jwks`));
  }
  return jwksClient;
}

function normalizeRole(role: unknown): UserRole {
  return role === 'admin' ? 'admin' : 'user';
}

async function resolveSessionUser(req: Request): Promise<AuthenticatedUser | null> {
  // 1. Primary: verify Better Auth HTTP-only session cookie
  const session = await getAuth().api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (session?.user) {
    const rawUser = session.user as unknown as {
      id: string;
      email: string;
      name: string;
      role?: string;
      phone?: string | null;
      defaultAddress?: string | null;
      isActive?: boolean;
    };

    const isActive = rawUser.isActive !== false;
    if (!isActive) {
      throw new ApiError(403, 'Account is suspended');
    }

    return {
      id: rawUser.id,
      email: rawUser.email,
      name: rawUser.name,
      role: normalizeRole(rawUser.role),
      phone: rawUser.phone ?? null,
      defaultAddress: rawUser.defaultAddress ?? null,
      isActive,
    };
  }

  // 2. Fallback: verify Better Auth JWT via JWKS when Bearer token is provided
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getJwksClient(), {
      issuer: env.betterAuthUrl,
    });
    const subjectId = typeof payload.sub === 'string' ? payload.sub : null;
    if (!subjectId || !ObjectId.isValid(subjectId)) {
      return null;
    }

    const dbUser = await getCollection<DbUserDoc>(COLLECTIONS.USERS).findOne({
      _id: new ObjectId(subjectId),
    });

    if (!dbUser) {
      return null;
    }
    if (dbUser.isActive === false) {
      throw new ApiError(403, 'Account is suspended');
    }

    return {
      id: dbUser._id.toHexString(),
      email: dbUser.email,
      name: dbUser.name,
      role: normalizeRole(dbUser.role),
      phone: dbUser.phone ?? null,
      defaultAddress: dbUser.defaultAddress ?? null,
      isActive: true,
    };
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    return null;
  }
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await resolveSessionUser(req);
    if (!user) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    req.user = await resolveSessionUser(req);
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'Insufficient permissions'));
      return;
    }
    next();
  };
}
