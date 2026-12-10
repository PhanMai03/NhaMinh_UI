import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api/cartApi';
import { useAuth } from './AuthContext';

const EMPTY_CART = { items: [], totalQuantity: 0, totalAmount: 0 };
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await cartApi.get();
      setCart(data);
    } catch {
      // Keep previous state; pages display explicit error when interacting
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (payload) => {
    const updated = await cartApi.add(payload);
    setCart(updated);
    return updated;
  };

  const updateQuantity = async (id, quantity) => {
    await cartApi.updateQuantity(id, quantity);
    await refreshCart();
  };

  const removeItem = async (id) => {
    await cartApi.remove(id);
    await refreshCart();
  };

  const clearCart = async () => {
    await cartApi.clear();
    setCart(EMPTY_CART);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
