import { ObjectId } from 'mongodb';
import { cartRepository, type CartItemDoc } from '../repositories/cart.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { ApiError } from '../utils/ApiError.js';

export interface HydratedCartItem {
  productId: string;
  slug: string;
  title: string;
  image: string;
  unitPrice: number;
  regularPrice: number;
  stock: number;
  quantity: number;
  variant: Record<string, string> | null;
  inStock: boolean;
}

function variantKey(variant?: Record<string, string> | null): string {
  if (!variant) return '';
  return JSON.stringify(
    Object.keys(variant)
      .sort()
      .reduce<Record<string, string>>((acc, k) => {
        acc[k] = variant[k];
        return acc;
      }, {})
  );
}

function isSameCartLine(
  a: { productId: ObjectId; variant?: Record<string, string> | null },
  b: { productId: ObjectId; variant?: Record<string, string> | null }
): boolean {
  return (
    a.productId.equals(b.productId) &&
    variantKey(a.variant) === variantKey(b.variant)
  );
}

function resolveEffectivePrice(regularPrice: number, salePrice: number | null): number {
  if (typeof salePrice === 'number' && salePrice >= 0 && salePrice < regularPrice) {
    return salePrice;
  }
  return regularPrice;
}

export class CartService {
  async hydrateItems(items: CartItemDoc[]): Promise<{
    items: HydratedCartItem[];
    subtotal: number;
  }> {
    const hydrated: HydratedCartItem[] = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await productRepository.findById(item.productId.toHexString());
      if (!product || !product.isActive) continue;

      const unitPrice = resolveEffectivePrice(product.regularPrice, product.salePrice);
      const primaryImage =
        product.images.find((i) => i.isPrimary)?.url ||
        product.images[0]?.url ||
        '';
      const cappedQty = Math.min(item.quantity, Math.max(1, product.stock));

      hydrated.push({
        productId: product._id.toHexString(),
        slug: product.slug,
        title: product.title,
        image: primaryImage,
        unitPrice,
        regularPrice: product.regularPrice,
        stock: product.stock,
        quantity: cappedQty,
        variant: item.variant,
        inStock: product.stock >= item.quantity,
      });

      subtotal += unitPrice * cappedQty;
    }

    return { items: hydrated, subtotal };
  }

  async getUserCart(userId: string) {
    const userObjId = new ObjectId(userId);
    const cart = await cartRepository.findByUserId(userObjId);
    const { items, subtotal } = await this.hydrateItems(cart?.items ?? []);
    return {
      items,
      subtotal,
      couponCode: cart?.couponCode ?? null,
    };
  }

  async addItem(
    userId: string,
    productId: string,
    quantity: number,
    variant: Record<string, string> | null = null
  ) {
    const product = await productRepository.findById(productId);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'Product not found');
    }
    if (product.stock < quantity) {
      throw new ApiError(409, 'Requested quantity exceeds available stock');
    }

    const userObjId = new ObjectId(userId);
    const cart = await cartRepository.findByUserId(userObjId);
    const currentItems = [...(cart?.items ?? [])];
    const prodObjId = new ObjectId(productId);

    const existingIdx = currentItems.findIndex((i) =>
      isSameCartLine(i, { productId: prodObjId, variant })
    );

    if (existingIdx >= 0) {
      const nextQty = currentItems[existingIdx].quantity + quantity;
      if (nextQty > product.stock) {
        throw new ApiError(409, 'Total quantity exceeds available stock');
      }
      currentItems[existingIdx] = {
        ...currentItems[existingIdx],
        quantity: nextQty,
      };
    } else {
      currentItems.push({
        productId: prodObjId,
        variant,
        quantity,
        addedAt: new Date(),
      });
    }

    await cartRepository.saveItems(userObjId, currentItems, cart?.couponCode ?? null);
    return this.getUserCart(userId);
  }

  async updateItemQuantity(
    userId: string,
    productId: string,
    quantity: number,
    variant: Record<string, string> | null = null
  ) {
    const product = await productRepository.findById(productId);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'Product not found');
    }
    if (product.stock < quantity) {
      throw new ApiError(409, 'Requested quantity exceeds available stock');
    }

    const userObjId = new ObjectId(userId);
    const cart = await cartRepository.findByUserId(userObjId);
    if (!cart) throw new ApiError(404, 'Cart not found');

    const prodObjId = new ObjectId(productId);
    const idx = cart.items.findIndex((i) =>
      isSameCartLine(i, { productId: prodObjId, variant })
    );
    if (idx < 0) throw new ApiError(404, 'Cart item not found');

    const nextItems = [...cart.items];
    nextItems[idx] = { ...nextItems[idx], quantity };

    await cartRepository.saveItems(userObjId, nextItems, cart.couponCode);
    return this.getUserCart(userId);
  }

  async removeItem(
    userId: string,
    productId: string,
    variant: Record<string, string> | null = null
  ) {
    const userObjId = new ObjectId(userId);
    const cart = await cartRepository.findByUserId(userObjId);
    if (!cart) return this.getUserCart(userId);

    const prodObjId = new ObjectId(productId);
    const nextItems = cart.items.filter(
      (i) => !isSameCartLine(i, { productId: prodObjId, variant })
    );

    await cartRepository.saveItems(userObjId, nextItems, cart.couponCode);
    return this.getUserCart(userId);
  }

  async mergeGuestCart(
    userId: string,
    guestItems: Array<{
      productId: string;
      quantity: number;
      variant?: Record<string, string> | null;
    }>
  ) {
    const userObjId = new ObjectId(userId);
    const existingCart = await cartRepository.findByUserId(userObjId);
    const merged = [...(existingCart?.items ?? [])];

    for (const g of guestItems) {
      if (!ObjectId.isValid(g.productId)) continue;
      const product = await productRepository.findById(g.productId);
      if (!product || !product.isActive || product.stock <= 0) continue;

      const prodObjId = product._id;
      const variant = g.variant ?? null;
      const idx = merged.findIndex((i) =>
        isSameCartLine(i, { productId: prodObjId, variant })
      );

      if (idx >= 0) {
        merged[idx] = {
          ...merged[idx],
          quantity: Math.min(merged[idx].quantity + g.quantity, product.stock),
        };
      } else {
        merged.push({
          productId: prodObjId,
          variant,
          quantity: Math.min(Math.max(1, g.quantity), product.stock),
          addedAt: new Date(),
        });
      }
    }

    await cartRepository.saveItems(userObjId, merged, existingCart?.couponCode ?? null);
    return this.getUserCart(userId);
  }

  async validateGuestItems(
    items: Array<{
      productId: string;
      quantity: number;
      variant?: Record<string, string> | null;
    }>
  ) {
    const docs: CartItemDoc[] = items
      .filter((i) => ObjectId.isValid(i.productId) && i.quantity >= 1)
      .map((i) => ({
        productId: new ObjectId(i.productId),
        variant: i.variant ?? null,
        quantity: i.quantity,
        addedAt: new Date(),
      }));

    return this.hydrateItems(docs);
  }
}

export const cartService = new CartService();
