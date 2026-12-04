import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import { useAuth } from '../hooks/useAuth.ts';
import { cartService } from '../services/storeService.ts';
import type { CartItem } from '../types/store.types.ts';

const GUEST_CART_KEY = 'lookbd_guest_cart';

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  discountAmount: number;
  isDrawerOpen: boolean;
  isSyncing: boolean;
}

type CartAction =
  | { type: 'HYDRATE'; payload: CartItem[] }
  | { type: 'ADD_ITEM'; payload: CartItem }
  | {
      type: 'UPDATE_QTY';
      payload: {
        productId: string;
        variant?: Record<string, string> | null;
        quantity: number;
      };
    }
  | {
      type: 'REMOVE_ITEM';
      payload: { productId: string; variant?: Record<string, string> | null };
    }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_COUPON'; payload: { code: string | null; discountAmount: number } }
  | { type: 'SET_DRAWER'; payload: boolean }
  | { type: 'SET_SYNCING'; payload: boolean };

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

function isSameItem(
  a: { productId: string; variant?: Record<string, string> | null },
  b: { productId: string; variant?: Record<string, string> | null }
): boolean {
  return a.productId === b.productId && variantKey(a.variant) === variantKey(b.variant);
}

function loadGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function saveGuestCart(items: CartItem[]) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

const initialState: CartState = {
  items: loadGuestCart(),
  couponCode: null,
  discountAmount: 0,
  isDrawerOpen: false,
  isSyncing: false,
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, items: action.payload, isSyncing: false };
    case 'ADD_ITEM': {
      const idx = state.items.findIndex((i) => isSameItem(i, action.payload));
      const nextItems = [...state.items];
      if (idx >= 0) {
        const mergedQty = Math.min(
          nextItems[idx].quantity + action.payload.quantity,
          action.payload.stock || 99
        );
        nextItems[idx] = { ...nextItems[idx], quantity: mergedQty };
      } else {
        nextItems.push(action.payload);
      }
      return { ...state, items: nextItems };
    }
    case 'UPDATE_QTY': {
      const nextItems = state.items
        .map((item) =>
          isSameItem(item, action.payload)
            ? {
                ...item,
                quantity: Math.max(1, Math.min(action.payload.quantity, item.stock || 99)),
              }
            : item
        );
      return { ...state, items: nextItems };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => !isSameItem(item, action.payload)),
      };
    case 'CLEAR_CART':
      return { ...state, items: [], couponCode: null, discountAmount: 0 };
    case 'SET_COUPON':
      return {
        ...state,
        couponCode: action.payload.code,
        discountAmount: action.payload.discountAmount,
      };
    case 'SET_DRAWER':
      return { ...state, isDrawerOpen: action.payload };
    case 'SET_SYNCING':
      return { ...state, isSyncing: action.payload };
    default:
      return state;
  }
}

interface CartContextValue extends CartState {
  itemCount: number;
  subtotal: number;
  addItem: (item: CartItem, openDrawer?: boolean) => Promise<void>;
  updateQuantity: (
    productId: string,
    quantity: number,
    variant?: Record<string, string> | null
  ) => Promise<void>;
  removeItem: (
    productId: string,
    variant?: Record<string, string> | null
  ) => Promise<void>;
  clearCart: () => void;
  setCoupon: (code: string | null, discountAmount: number) => void;
  setDrawerOpen: (open: boolean) => void;
  validateGuestCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated } = useAuth();

  // Persist guest cart locally when unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      saveGuestCart(state.items);
    }
  }, [state.items, isAuthenticated]);

  // Merge guest cart with server cart upon authentication
  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;
    async function syncAuthenticatedCart() {
      dispatch({ type: 'SET_SYNCING', payload: true });
      try {
        const guestItems = loadGuestCart();
        if (guestItems.length > 0) {
          const merged = await cartService.mergeGuestCart(
            guestItems.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              variant: i.variant ?? null,
            }))
          );
          if (!cancelled) {
            localStorage.removeItem(GUEST_CART_KEY);
            dispatch({ type: 'HYDRATE', payload: merged.items });
          }
        } else {
          const serverCart = await cartService.getCart();
          if (!cancelled) {
            dispatch({ type: 'HYDRATE', payload: serverCart.items });
          }
        }
      } catch {
        // Keep current local items if Step 6 cart API is not yet active
        if (!cancelled) {
          dispatch({ type: 'SET_SYNCING', payload: false });
        }
      }
    }

    void syncAuthenticatedCart();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const addItem = useCallback(
    async (item: CartItem, openDrawer = true) => {
      dispatch({ type: 'ADD_ITEM', payload: item });
      if (openDrawer) {
        dispatch({ type: 'SET_DRAWER', payload: true });
      }
      if (isAuthenticated) {
        try {
          await cartService.addItem(item.productId, item.quantity, item.variant);
        } catch {
          // Non-blocking until Step 6 cart endpoints are deployed
        }
      }
    },
    [isAuthenticated]
  );

  const updateQuantity = useCallback(
    async (
      productId: string,
      quantity: number,
      variant?: Record<string, string> | null
    ) => {
      dispatch({ type: 'UPDATE_QTY', payload: { productId, quantity, variant } });
      if (isAuthenticated) {
        try {
          await cartService.updateItem(productId, quantity, variant);
        } catch {
          // Non-blocking until Step 6 cart endpoints are deployed
        }
      }
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (productId: string, variant?: Record<string, string> | null) => {
      dispatch({ type: 'REMOVE_ITEM', payload: { productId, variant } });
      if (isAuthenticated) {
        try {
          await cartService.removeItem(productId, variant);
        } catch {
          // Non-blocking until Step 6 cart endpoints are deployed
        }
      }
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(() => {
    localStorage.removeItem(GUEST_CART_KEY);
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const setCoupon = useCallback((code: string | null, discountAmount: number) => {
    dispatch({ type: 'SET_COUPON', payload: { code, discountAmount } });
  }, []);

  const setDrawerOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_DRAWER', payload: open });
  }, []);

  const validateGuestCart = useCallback(async () => {
    if (isAuthenticated || state.items.length === 0) return;
    try {
      const validated = await cartService.validateCart(
        state.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          variant: i.variant ?? null,
        }))
      );
      dispatch({ type: 'HYDRATE', payload: validated.items });
    } catch {
      // Keep local items if server is unreachable
    }
  }, [isAuthenticated, state.items]);

  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        ...state,
        itemCount,
        subtotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        setCoupon,
        setDrawerOpen,
        validateGuestCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
