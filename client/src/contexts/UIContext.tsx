import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
} from 'react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface UIState {
  isSearchModalOpen: boolean;
  isMobileMenuOpen: boolean;
  isFilterDrawerOpen: boolean;
  toasts: ToastMessage[];
}

type UIAction =
  | { type: 'SET_SEARCH_MODAL'; payload: boolean }
  | { type: 'SET_MOBILE_MENU'; payload: boolean }
  | { type: 'SET_FILTER_DRAWER'; payload: boolean }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string };

const initialState: UIState = {
  isSearchModalOpen: false,
  isMobileMenuOpen: false,
  isFilterDrawerOpen: false,
  toasts: [],
};

function uiReducer(state: UIState, action: UIAction): UIState {
  switch (action.type) {
    case 'SET_SEARCH_MODAL':
      return { ...state, isSearchModalOpen: action.payload };
    case 'SET_MOBILE_MENU':
      return { ...state, isMobileMenuOpen: action.payload };
    case 'SET_FILTER_DRAWER':
      return { ...state, isFilterDrawerOpen: action.payload };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };
    default:
      return state;
  }
}

interface UIContextValue extends UIState {
  setSearchModalOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setFilterDrawerOpen: (open: boolean) => void;
  showToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(uiReducer, initialState);

  const setSearchModalOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_SEARCH_MODAL', payload: open });
  }, []);

  const setMobileMenuOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_MOBILE_MENU', payload: open });
  }, []);

  const setFilterDrawerOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_FILTER_DRAWER', payload: open });
  }, []);

  const dismissToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const showToast = useCallback(
    (text: string, type: ToastMessage['type'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      dispatch({ type: 'ADD_TOAST', payload: { id, type, text } });
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: id });
      }, 3500);
    },
    []
  );

  return (
    <UIContext.Provider
      value={{
        ...state,
        setSearchModalOpen,
        setMobileMenuOpen,
        setFilterDrawerOpen,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
