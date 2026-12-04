export function formatPrice(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-BD')} ৳`;
}

export function getEffectivePrice(regularPrice: number, salePrice?: number | null): number {
  if (typeof salePrice === 'number' && salePrice >= 0 && salePrice < regularPrice) {
    return salePrice;
  }
  return regularPrice;
}

export function getDiscountPercent(regularPrice: number, salePrice?: number | null): number {
  if (typeof salePrice !== 'number' || salePrice >= regularPrice || regularPrice <= 0) {
    return 0;
  }
  return Math.round(((regularPrice - salePrice) / regularPrice) * 100);
}

export function extractApiError(err: unknown, fallback = 'Something went wrong'): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const res = (err as { response?: { data?: { message?: string } } }).response;
    if (res?.data?.message) return res.data.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
