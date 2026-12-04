import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import { useAuth } from '../hooks/useAuth.ts';
import { useUI } from './UIContext.tsx';
import { wishlistService } from '../services/storeService.ts';
import type { Product } from '../types/store.types.ts';

interface WishlistState {
  items: Product[];
  isLoading: boolean;
}

type WishlistAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ITEMS'; payload: Product[] }
  | { type: 'REMOVE_ITEM'; payload: string };

const initialState: WishlistState = {
  items: [],
  isLoading: false,
};

function wishlistReducer(
  state: WishlistState,
  action: WishlistAction
): WishlistState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ITEMS':
      return { items: action.payload, isLoading: false };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((p) => p._id !== action.payload),
      };
    default:
      return state;
  }
}

interface WishlistContextValue extends WishlistState {
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  const { isAuthenticated } = useAuth();
  const { showToast } = useUI();

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      dispatch({ type: 'SET_ITEMS', payload: [] });
      return;
    }
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const products = await wishlistService.getWishlist();
      dispatch({ type: 'SET_ITEMS', payload: products });
    } catch {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = useCallback(
    (productId: string) => state.items.some((p) => p._id === productId),
    [state.items]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!isAuthenticated) {
        showToast('Please log in to save items to your wishlist', 'info');
        return;
      }
      const prevItems = state.items;
      const exists = prevItems.some((p) => p._id === product._id);
      if (exists) {
        dispatch({ type: 'REMOVE_ITEM', payload: product._id });
        try {
          await wishlistService.removeProduct(product._id);
          showToast('Removed from wishlist', 'info');
        } catch {
          dispatch({ type: 'SET_ITEMS', payload: prevItems });
          showToast('Could not update wishlist', 'error');
        }
      } else {
        dispatch({ type: 'SET_ITEMS', payload: [...prevItems, product] });
        try {
          await wishlistService.addProduct(product._id);
          showToast('Added to wishlist', 'success');
        } catch {
          dispatch({ type: 'SET_ITEMS', payload: prevItems });
          showToast('Could not update wishlist', 'error');
        }
      }
    },
    [isAuthenticated, showToast, state.items]
  );

  return (
    <WishlistContext.Provider
      value={{
        ...state,
        isInWishlist,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
