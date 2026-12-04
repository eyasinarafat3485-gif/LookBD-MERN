import { ObjectId } from 'mongodb';
import { ApiError } from './ApiError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_REGEX = /^(\+?8801|01)[3-9]\d{8}$/;

export function assertValidObjectId(id: unknown, fieldName = 'id'): ObjectId {
  if (typeof id !== 'string' || !ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${fieldName}`);
  }
  return new ObjectId(id);
}

export function assertNonEmptyString(
  value: unknown,
  fieldName: string,
  minLen = 1,
  maxLen = 500
): string {
  if (typeof value !== 'string') {
    throw new ApiError(400, `${fieldName} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) {
    throw new ApiError(
      400,
      `${fieldName} must be between ${minLen} and ${maxLen} characters`
    );
  }
  return trimmed;
}

export function assertEmail(value: unknown, fieldName = 'email'): string {
  const email = assertNonEmptyString(value, fieldName, 5, 160).toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, `Invalid ${fieldName} format`);
  }
  return email;
}

export function assertBdPhone(value: unknown, fieldName = 'phone'): string {
  const phone = assertNonEmptyString(value, fieldName, 11, 16).replace(/[\s-]/g, '');
  if (!BD_PHONE_REGEX.test(phone)) {
    throw new ApiError(400, `Invalid Bangladesh ${fieldName} number`);
  }
  // Normalize to 01XXXXXXXXX
  if (phone.startsWith('+880')) return `0${phone.slice(4)}`;
  if (phone.startsWith('880')) return `0${phone.slice(3)}`;
  return phone;
}

export function assertNumberRange(
  value: unknown,
  fieldName: string,
  min: number,
  max = Number.MAX_SAFE_INTEGER,
  integerOnly = false
): number {
  const num = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof num !== 'number' || Number.isNaN(num) || !Number.isFinite(num)) {
    throw new ApiError(400, `${fieldName} must be a valid number`);
  }
  if (integerOnly && !Number.isInteger(num)) {
    throw new ApiError(400, `${fieldName} must be an integer`);
  }
  if (num < min || num > max) {
    throw new ApiError(400, `${fieldName} must be between ${min} and ${max}`);
  }
  return num;
}

export function assertEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fieldName: string
): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new ApiError(400, `${fieldName} must be one of: ${allowed.join(', ')}`);
  }
  return value as T;
}

export function parsePagination(
  pageParam: unknown,
  limitParam: unknown,
  defaultLimit = 12,
  maxLimit = 48
): { page: number; limit: number; skip: number } {
  const page = pageParam !== undefined ? assertNumberRange(pageParam, 'page', 1, 10000, true) : 1;
  const limit =
    limitParam !== undefined
      ? assertNumberRange(limitParam, 'limit', 1, maxLimit, true)
      : defaultLimit;
  return { page, limit, skip: (page - 1) * limit };
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
